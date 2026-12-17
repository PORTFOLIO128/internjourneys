import { NextResponse } from 'next/server';
import {
  CERTIFICATE_PRICING_OPTIONS,
  isAllowedCertificateBasePrice,
} from '@/lib/payments/coupon';
import { getCertificatePricingConfig } from '@/lib/payments/serverPricing';
import { createServerSupabaseClient, createServiceRoleSupabaseClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function authorizeAdmin(request: Request) {
  const authorization = request.headers.get('authorization');
  const accessToken = authorization?.startsWith('Bearer ') ? authorization.slice(7) : null;
  if (!accessToken) {
    return { response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }) };
  }

  const userClient = createServerSupabaseClient(accessToken);
  const { data: { user }, error: authError } = await userClient.auth.getUser(accessToken);
  if (authError || !user) {
    return { response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }) };
  }

  const { data: profile, error: profileError } = await userClient
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();
  if (profileError) throw profileError;
  if (profile?.role !== 'admin') {
    return { response: NextResponse.json({ error: 'Admin access required.' }, { status: 403 }) };
  }

  return {
    adminId: user.id,
    serviceClient: createServiceRoleSupabaseClient(),
  };
}

export async function GET(request: Request) {
  try {
    const authorization = await authorizeAdmin(request);
    if ('response' in authorization) return authorization.response;

    const pricing = await getCertificatePricingConfig(authorization.serviceClient);
    return NextResponse.json({
      pricing,
      options: CERTIFICATE_PRICING_OPTIONS,
    });
  } catch (error) {
    console.error('Could not load admin payment settings:', error);
    return NextResponse.json({ error: 'Could not load payment settings.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const authorization = await authorizeAdmin(request);
    if ('response' in authorization) return authorization.response;

    const body = await request.json() as { basePriceRupees?: unknown };
    const parsedPrice = Number(body.basePriceRupees);
    if (!isAllowedCertificateBasePrice(parsedPrice)) {
      return NextResponse.json(
        { error: 'Choose one of the 4 allowed prices: ₹199, ₹149, ₹99, or ₹49.' },
        { status: 400 }
      );
    }

    const updatedAt = new Date().toISOString();
    const { error } = await authorization.serviceClient
      .from('payment_settings')
      .upsert(
        {
          id: 'default',
          base_price_rupees: parsedPrice,
          updated_by: authorization.adminId,
          updated_at: updatedAt,
        },
        { onConflict: 'id' }
      );

    if (error) {
      if (error.code === '42P01' || error.code === 'PGRST205') {
        return NextResponse.json(
          { error: 'Run the payment settings SQL migration in Supabase before changing the fee.' },
          { status: 503 }
        );
      }
      throw error;
    }

    const pricing = await getCertificatePricingConfig(authorization.serviceClient);
    return NextResponse.json({
      pricing,
      options: CERTIFICATE_PRICING_OPTIONS,
    });
  } catch (error) {
    console.error('Could not save admin payment settings:', error);
    return NextResponse.json({ error: 'Could not save payment settings.' }, { status: 500 });
  }
}
