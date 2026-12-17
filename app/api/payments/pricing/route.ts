import { NextResponse } from 'next/server';
import { getCertificatePricingConfig } from '@/lib/payments/serverPricing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const pricing = await getCertificatePricingConfig();
  return NextResponse.json(pricing, {
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}
