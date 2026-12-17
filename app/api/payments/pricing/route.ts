import { NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { getCertificatePricingConfig } from '@/lib/payments/serverPricing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET() {
  noStore();
  const pricing = await getCertificatePricingConfig();
  return NextResponse.json(pricing, {
    headers: {
      'Cache-Control': 'private, no-store, no-cache, max-age=0, must-revalidate',
      Pragma: 'no-cache',
      'CDN-Cache-Control': 'no-store',
      'Vercel-CDN-Cache-Control': 'no-store',
    },
  });
}
