import { NextResponse } from 'next/server';
import { normalizeCouponCode } from '@/lib/payments/coupon';
import { createServerSupabaseClient, createServiceRoleSupabaseClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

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

  return { serviceClient: createServiceRoleSupabaseClient() };
}

export async function GET(request: Request) {
  try {
    const authorization = await authorizeAdmin(request);
    if ('response' in authorization) return authorization.response;
    const { serviceClient } = authorization;
    const url = new URL(request.url);
    const couponId = url.searchParams.get('id');

    if (!couponId) {
      const { data: coupons, error: couponsError } = await serviceClient
        .from('certificate_coupons')
        .select('id, code, creator_name, is_active, created_at, updated_at')
        .order('created_at', { ascending: false });
      if (couponsError) throw couponsError;

      const results = await Promise.all((coupons || []).map(async (coupon) => {
        const { count, error } = await serviceClient
          .from('payments')
          .select('id', { count: 'exact', head: true })
          .eq('coupon_id', coupon.id)
          .eq('provider', 'razorpay')
          .eq('purpose', 'Certificate fee')
          .eq('status', 'Completed')
          .not('provider_payment_id', 'is', null);
        if (error) throw error;
        return { ...coupon, successfulPayments: count || 0 };
      }));
      return NextResponse.json({ coupons: results });
    }

    const pageValue = Number(url.searchParams.get('page') || '1');
    const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
    const pageSize = 50;
    const { data: coupon, error: couponError } = await serviceClient
      .from('certificate_coupons')
      .select('id, code, creator_name, is_active')
      .eq('id', couponId)
      .maybeSingle();
    if (couponError) throw couponError;
    if (!coupon) return NextResponse.json({ error: 'Coupon not found.' }, { status: 404 });

    const { data: payments, count, error: paymentsError } = await serviceClient
      .from('payments')
      .select('id, student_id, student_email, amount, currency, status, paid_at, provider_payment_id', { count: 'exact' })
      .eq('coupon_id', couponId)
      .eq('provider', 'razorpay')
      .eq('purpose', 'Certificate fee')
      .eq('status', 'Completed')
      .not('provider_payment_id', 'is', null)
      .order('paid_at', { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);
    if (paymentsError) throw paymentsError;

    const studentIds = Array.from(new Set((payments || []).map((payment) => payment.student_id)));
    const { data: profiles, error: profilesError } = studentIds.length
      ? await serviceClient.from('profiles').select('id, full_name').in('id', studentIds)
      : { data: [], error: null };
    if (profilesError) throw profilesError;
    const names = new Map((profiles || []).map((profile) => [profile.id, profile.full_name]));

    return NextResponse.json({
      coupon,
      payments: (payments || []).map((payment) => ({
        ...payment,
        studentName: names.get(payment.student_id) || 'Student',
      })),
      total: count || 0,
      page,
      pageSize,
    });
  } catch (error) {
    console.error('Could not load admin coupons:', error);
    return NextResponse.json({ error: 'Could not load coupon information.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const authorization = await authorizeAdmin(request);
    if ('response' in authorization) return authorization.response;

    const body = await request.json() as { code?: unknown; creatorName?: unknown };
    const code = normalizeCouponCode(body.code);
    const creatorName = typeof body.creatorName === 'string' ? body.creatorName.trim() : '';
    if (!code || creatorName.length < 1 || creatorName.length > 100) {
      return NextResponse.json({ error: 'Enter a valid coupon code and creator name.' }, { status: 400 });
    }

    const { data, error } = await authorization.serviceClient
      .from('certificate_coupons')
      .insert({ code, creator_name: creatorName })
      .select('id, code, creator_name, is_active')
      .single();
    if (error?.code === '23505') {
      return NextResponse.json({ error: 'That coupon code already exists.' }, { status: 409 });
    }
    if (error) throw error;
    return NextResponse.json({ coupon: data }, { status: 201 });
  } catch (error) {
    console.error('Could not create admin coupon:', error);
    return NextResponse.json({ error: 'Could not create the coupon.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const authorization = await authorizeAdmin(request);
    if ('response' in authorization) return authorization.response;

    const body = await request.json() as {
      id?: unknown;
      code?: unknown;
      creatorName?: unknown;
      isActive?: unknown;
    };
    if (typeof body.id !== 'string' || !body.id) {
      return NextResponse.json({ error: 'A coupon ID is required.' }, { status: 400 });
    }
    const code = normalizeCouponCode(body.code);
    const creatorName = typeof body.creatorName === 'string' ? body.creatorName.trim() : '';
    if (!code || creatorName.length < 1 || creatorName.length > 100 || typeof body.isActive !== 'boolean') {
      return NextResponse.json({ error: 'Enter a valid coupon code, creator name, and status.' }, { status: 400 });
    }

    const { data, error } = await authorization.serviceClient
      .from('certificate_coupons')
      .update({ code, creator_name: creatorName, is_active: body.isActive, updated_at: new Date().toISOString() })
      .eq('id', body.id)
      .select('id, code, creator_name, is_active')
      .maybeSingle();
    if (error?.code === '23505') {
      return NextResponse.json({ error: 'That coupon code already exists.' }, { status: 409 });
    }
    if (error) throw error;
    if (!data) return NextResponse.json({ error: 'Coupon not found.' }, { status: 404 });
    return NextResponse.json({ coupon: data });
  } catch (error) {
    console.error('Could not update admin coupon:', error);
    return NextResponse.json({ error: 'Could not update the coupon.' }, { status: 500 });
  }
}
