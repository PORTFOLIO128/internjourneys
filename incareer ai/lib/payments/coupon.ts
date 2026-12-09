export const CERTIFICATE_PRICE_RUPEES = 199;
export const CERTIFICATE_COUPON_DISCOUNT_RUPEES = 100;
export const COUPON_CERTIFICATE_PRICE_RUPEES = CERTIFICATE_PRICE_RUPEES - CERTIFICATE_COUPON_DISCOUNT_RUPEES;

export function normalizeCouponCode(value: unknown) {
  if (typeof value !== 'string') return null;
  const code = value.trim().toUpperCase();
  return /^[A-Z0-9][A-Z0-9_-]{2,39}$/.test(code) ? code : null;
}
