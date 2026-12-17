export const ALLOWED_CERTIFICATE_BASE_PRICES = [199, 149, 99, 49] as const;

export type CertificateBasePrice = (typeof ALLOWED_CERTIFICATE_BASE_PRICES)[number];

export const CERTIFICATE_PRICE_RUPEES = 199;
export const CERTIFICATE_COUPON_DISCOUNT_RUPEES = 100;
export const COUPON_CERTIFICATE_PRICE_RUPEES = CERTIFICATE_PRICE_RUPEES - CERTIFICATE_COUPON_DISCOUNT_RUPEES;

export interface CertificatePricingConfig {
  basePriceRupees: CertificateBasePrice;
  couponsEnabled: boolean;
  couponDiscountRupees: number;
  discountedPriceRupees: number;
  label: string;
  description: string;
}

export const CERTIFICATE_PRICING_OPTIONS: readonly CertificatePricingConfig[] = [
  {
    basePriceRupees: 199,
    couponsEnabled: true,
    couponDiscountRupees: 100,
    discountedPriceRupees: 99,
    label: '₹199 with Coupon Code',
    description: 'Students pay ₹199, or ₹99 after applying any active coupon code (₹100 OFF).',
  },
  {
    basePriceRupees: 149,
    couponsEnabled: true,
    couponDiscountRupees: 50,
    discountedPriceRupees: 99,
    label: '₹149 with ₹50 Coupon Code',
    description: 'Students pay ₹149, or ₹99 after applying any active coupon code (₹50 OFF).',
  },
  {
    basePriceRupees: 99,
    couponsEnabled: false,
    couponDiscountRupees: 0,
    discountedPriceRupees: 99,
    label: '₹99 (No Coupon Code)',
    description: 'Flat ₹99 fee. Coupon input is hidden from students.',
  },
  {
    basePriceRupees: 49,
    couponsEnabled: false,
    couponDiscountRupees: 0,
    discountedPriceRupees: 49,
    label: '₹49 (No Coupon Code)',
    description: 'Flat ₹49 offer fee. Coupon input is hidden from students.',
  },
] as const;

export const DEFAULT_CERTIFICATE_PRICING = CERTIFICATE_PRICING_OPTIONS[0];

export function isAllowedCertificateBasePrice(value: unknown): value is CertificateBasePrice {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    (ALLOWED_CERTIFICATE_BASE_PRICES as readonly number[]).includes(value);
}

export function getPricingForBasePrice(basePriceRupees: number): CertificatePricingConfig {
  const matched = CERTIFICATE_PRICING_OPTIONS.find((option) => option.basePriceRupees === basePriceRupees);
  if (!matched) {
    throw new Error('Certificate base price must be 199, 149, 99, or 49.');
  }
  return matched;
}

export function calculatePayableRupees(
  basePriceRupees: CertificateBasePrice,
  hasValidCoupon: boolean
): number {
  const config = getPricingForBasePrice(basePriceRupees);
  if (config.couponsEnabled && hasValidCoupon) {
    return config.discountedPriceRupees;
  }
  return config.basePriceRupees;
}

export function formatCertificatePriceSummary(
  pricing: Pick<CertificatePricingConfig, 'basePriceRupees' | 'couponsEnabled' | 'couponDiscountRupees' | 'discountedPriceRupees'>
): string {
  if (!pricing.couponsEnabled) {
    return `₹${pricing.basePriceRupees}`;
  }
  if (pricing.couponDiscountRupees === 50) {
    return `₹${pricing.basePriceRupees} (₹${pricing.discountedPriceRupees} w/ ₹50 coupon)`;
  }
  return `₹${pricing.basePriceRupees} (₹${pricing.discountedPriceRupees} w/ coupon)`;
}

export function normalizeCouponCode(value: unknown) {
  if (typeof value !== 'string') return null;
  const code = value.trim().toUpperCase();
  return /^[A-Z0-9][A-Z0-9_-]{2,39}$/.test(code) ? code : null;
}
