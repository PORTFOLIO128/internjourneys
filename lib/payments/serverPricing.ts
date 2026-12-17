import type { SupabaseClient } from '@supabase/supabase-js';
import {
  DEFAULT_CERTIFICATE_PRICING,
  getPricingForBasePrice,
  isAllowedCertificateBasePrice,
  type CertificatePricingConfig,
} from '@/lib/payments/coupon';
import { createServiceRoleSupabaseClient } from '@/lib/supabase/server';

export interface LiveCertificatePricing extends CertificatePricingConfig {
  updatedAt: string | null;
}

function isMissingSettingsTableError(error: unknown) {
  if (!error || typeof error !== 'object') return false;
  const code = 'code' in error ? String(error.code) : '';
  const message = 'message' in error ? String(error.message) : '';
  return code === '42P01' || code === 'PGRST205' || message.includes('payment_settings');
}

export async function getCertificatePricingConfig(
  serviceClient?: SupabaseClient
): Promise<LiveCertificatePricing> {
  try {
    const client = serviceClient ?? createServiceRoleSupabaseClient();
    const { data, error } = await client
      .from('payment_settings')
      .select('base_price_rupees, updated_at')
      .eq('id', 'default')
      .maybeSingle();

    if (error) {
      if (isMissingSettingsTableError(error)) {
        return { ...DEFAULT_CERTIFICATE_PRICING, updatedAt: null };
      }
      throw error;
    }

    const rawPrice = Number(data?.base_price_rupees);
    if (!isAllowedCertificateBasePrice(rawPrice)) {
      return { ...DEFAULT_CERTIFICATE_PRICING, updatedAt: null };
    }

    return {
      ...getPricingForBasePrice(rawPrice),
      updatedAt: typeof data?.updated_at === 'string' ? data.updated_at : null,
    };
  } catch (error) {
    if (isMissingSettingsTableError(error)) {
      return { ...DEFAULT_CERTIFICATE_PRICING, updatedAt: null };
    }
    console.warn('Falling back to default certificate pricing:', error);
    return { ...DEFAULT_CERTIFICATE_PRICING, updatedAt: null };
  }
}
