import { NextResponse } from 'next/server';
import { normalizeCouponCode } from '@/lib/payments/coupon';
import { getCertificatePricingConfig } from '@/lib/payments/serverPricing';
import { createServerSupabaseClient, createServiceRoleSupabaseClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const authorization = request.headers.get('authorization');
  const accessToken = authorization?.startsWith('Bearer ') ? authorization.slice(7) : null;
  if (!accessToken) {
    return NextResponse.json({ error: 'Please sign in before applying a coupon.' }, { status: 401 });
  }

  try {
    const userClient = createServerSupabaseClient(accessToken);
    const { data: { user }, error: authError } = await userClient.auth.getUser(accessToken);
    if (authError || !user) {
      return NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 });
    }

    const { data: profile, error: profileError } = await userClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();
    if (profileError) throw profileError;
    if (profile?.role !== 'student') {
      return NextResponse.json({ error: 'Only students can use certificate coupons.' }, { status: 403 });
    }

    const body = await request.json() as { code?: unknown };
    const code = normalizeCouponCode(body.code);
    if (!code) {
      return NextResponse.json({ error: 'Enter a valid coupon code.' }, { status: 400 });
    }

    const serviceClient = createServiceRoleSupabaseClient();
    const pricing = await getCertificatePricingConfig(serviceClient);
    if (!pricing.couponsEnabled) {
      return NextResponse.json(
        { error: `Coupons are not applicable when the certificate fee is ₹${pricing.basePriceRupees}.` },
        { status: 400 }
      );
    }

    const { data: coupon, error: couponError } = await serviceClient
      .from('certificate_coupons')
      .select('id, code, is_active')
      .eq('code', code)
      .maybeSingle();
    if (couponError) throw couponError;
    if (!coupon?.is_active) {
      return NextResponse.json({ error: 'This coupon code is invalid or inactive.' }, { status: 400 });
    }

    return NextResponse.json({
      code: coupon.code,
      valid: true,
      discountRupees: pricing.couponDiscountRupees,
      finalPriceRupees: pricing.discountedPriceRupees,
      pricing,
    });
  } catch (error) {
    console.error('Could not validate certificate coupon:', error);
    return NextResponse.json({ error: 'Could not validate this coupon. Please try again.' }, { status: 500 });
  }
}
