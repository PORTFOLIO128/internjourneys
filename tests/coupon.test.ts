import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeCouponCode, CERTIFICATE_PRICE_RUPEES, COUPON_CERTIFICATE_PRICE_RUPEES } from '../lib/payments/coupon';
import { getCertificateFeeRupees, getRazorpayCertificateAmountPaise } from '../lib/payments/razorpay';

test('normalizes codes without accepting malformed input', () => {
  assert.equal(normalizeCouponCode('  bhuvan100 '), 'BHUVAN100');
  assert.equal(normalizeCouponCode('TECH-100'), 'TECH-100');
  assert.equal(normalizeCouponCode('ab'), null);
  assert.equal(normalizeCouponCode('bad code'), null);
  assert.equal(normalizeCouponCode(null), null);
});

test('charges the standard amount without a coupon and discounted amount with one', () => {
  assert.equal(CERTIFICATE_PRICE_RUPEES, 199);
  assert.equal(COUPON_CERTIFICATE_PRICE_RUPEES, 99);
  assert.equal(getCertificateFeeRupees(false), 199);
  assert.equal(getCertificateFeeRupees(true), 99);
  assert.equal(getRazorpayCertificateAmountPaise(199), 19900);
  assert.equal(getRazorpayCertificateAmountPaise(99), 9900);
  assert.throws(() => getRazorpayCertificateAmountPaise(100));
});
