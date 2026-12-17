'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { DashboardNavbar } from '@/components/layout/DashboardNavbar';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Loader2,
  Lock,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/lib/authContext';
import { supabase } from '@/lib/supabase/client';
import {
  DEFAULT_CERTIFICATE_PRICING,
  calculatePayableRupees,
  type CertificatePricingConfig,
} from '@/lib/payments/coupon';

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpaySuccessResponse) => void;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color: string };
  modal?: { ondismiss?: () => void };
}

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open(): void;
  on(event: 'payment.failed', handler: (response: RazorpayFailureResponse) => void): void;
}

interface RazorpayFailureResponse {
  error?: {
    description?: string;
    reason?: string;
  };
}

type CheckoutResolution = 'Completed' | 'Pending' | 'Failed' | 'Cancelled' | 'Refunded';

interface CheckoutResolutionResponse {
  status?: CheckoutResolution;
  error?: string;
}

interface RazorpayOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  key: string;
}

interface AppliedCoupon {
  code: string;
}

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise<boolean>((resolve) => {
    const existingScript = document.querySelector<HTMLScriptElement>('script[data-razorpay-checkout]');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existingScript.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.razorpayCheckout = 'true';
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

async function verifyPayment(
  orderId: string,
  paymentId: string,
  signature: string,
  accessToken: string
) {
  const response = await fetch('/api/payments/verify', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ orderId, paymentId, signature }),
  });
  const result = await response.json() as { error?: string };
  if (!response.ok) throw new Error(result.error || 'Razorpay has not confirmed payment yet.');
}

export default function PaymentsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const prefersReducedMotion = useReducedMotion();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponSuccessVisible, setCouponSuccessVisible] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentStatusLoading, setPaymentStatusLoading] = useState(true);
  const [paymentStatusError, setPaymentStatusError] = useState('');
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [providerPaymentPending, setProviderPaymentPending] = useState(false);
  const [pricing, setPricing] = useState<CertificatePricingConfig | null>(null);
  const [pendingVerification, setPendingVerification] = useState<{
    response: RazorpaySuccessResponse;
    accessToken: string;
  } | null>(null);

  const refreshPricing = useCallback(async (): Promise<CertificatePricingConfig | null> => {
    try {
      const pricingResponse = await fetch(`/api/payments/pricing?t=${Date.now()}`, {
        cache: 'no-store',
        headers: { Pragma: 'no-cache' },
      });
      if (!pricingResponse.ok) return null;
      const livePricing = await pricingResponse.json() as CertificatePricingConfig;
      if (typeof livePricing.basePriceRupees === 'number') {
        setPricing(livePricing);
        if (!livePricing.couponsEnabled) {
          setAppliedCoupon(null);
          setCouponCode('');
          setCouponError('');
          setCouponSuccessVisible(false);
        }
        return livePricing;
      }
    } catch {
      // Ignore background pricing fetch error; status call or fallback below handles it.
    }
    return null;
  }, []);

  const refreshPaymentStatus = useCallback(async () => {
    setPaymentStatusLoading(true);
    setPaymentStatusError('');
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session) {
        const fetched = await refreshPricing();
        if (!fetched) setPricing((prev) => prev ?? DEFAULT_CERTIFICATE_PRICING);
        setPaymentCompleted(false);
        setPaymentStatusLoading(false);
        return;
      }

      const statusResponse = await fetch(`/api/payments/status?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${session.access_token}`, Pragma: 'no-cache' },
        cache: 'no-store',
      });
      const status = await statusResponse.json() as {
        paymentCompleted?: boolean;
        orderIds?: string[];
        pricing?: CertificatePricingConfig;
        error?: string;
      };
      if (!statusResponse.ok) throw new Error(status.error || 'Could not check payment status.');

      if (status.pricing) {
        setPricing(status.pricing);
        if (!status.pricing.couponsEnabled) {
          setAppliedCoupon(null);
          setCouponCode('');
          setCouponError('');
          setCouponSuccessVisible(false);
        }
      }

      if (status.paymentCompleted) {
        setPaymentCompleted(true);
        setProviderPaymentPending(false);
        return;
      }

      let unresolved = false;
      for (const orderId of status.orderIds || []) {
        const resolutionResponse = await fetch('/api/payments/resolve-checkout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ orderId }),
        });
        const resolution = await resolutionResponse.json() as CheckoutResolutionResponse;
        if (!resolutionResponse.ok) {
          throw new Error(resolution.error || 'Could not verify your previous payment.');
        }
        if (resolution.status === 'Completed') {
          setPaymentCompleted(true);
          setProviderPaymentPending(false);
          return;
        }
        if (resolution.status === 'Pending') unresolved = true;
      }

      setPaymentCompleted(false);
      setProviderPaymentPending(unresolved);
    } catch (paymentError) {
      console.error('Could not load certificate payment status:', paymentError);
      setPaymentStatusError(
        paymentError instanceof Error
          ? paymentError.message
          : 'Could not check your payment status. Please retry before making another payment.'
      );
    } finally {
      setPaymentStatusLoading(false);
    }
  }, [refreshPricing]);

  useEffect(() => {
    void refreshPricing();
  }, [refreshPricing]);

  useEffect(() => {
    if (authLoading) return;
    void refreshPaymentStatus();
  }, [authLoading, refreshPaymentStatus]);

  useEffect(() => {
    if (!couponSuccessVisible) return;
    const timeoutId = window.setTimeout(() => setCouponSuccessVisible(false), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [couponSuccessVisible]);

  const confirmCapturedPayment = async (attempt: NonNullable<typeof pendingVerification>) => {
    setProcessing(true);
    setError('');
    try {
      await verifyPayment(
        attempt.response.razorpay_order_id,
        attempt.response.razorpay_payment_id,
        attempt.response.razorpay_signature,
        attempt.accessToken
      );
      setPendingVerification(null);
      setPaymentCompleted(true);
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : 'Could not confirm payment.');
    } finally {
      setProcessing(false);
    }
  };

  const checkPreviousPayment = async () => {
    setError('');
    await refreshPaymentStatus();
  };

  const resolveCheckout = async (orderId: string, accessToken: string) => {
    setProcessing(true);
    setError('');
    try {
      const response = await fetch('/api/payments/resolve-checkout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ orderId }),
      });
      const result = await response.json() as CheckoutResolutionResponse;
      if (!response.ok) throw new Error(result.error || 'Could not verify checkout status.');

      if (result.status === 'Completed') {
        setPaymentCompleted(true);
        setProviderPaymentPending(false);
      } else if (result.status === 'Failed') {
        setProviderPaymentPending(false);
        setError('Razorpay confirmed that this attempt failed. No successful payment was recorded. You can try again.');
      } else if (result.status === 'Cancelled') {
        setProviderPaymentPending(false);
        setError('Checkout was cancelled before a payment attempt. No payment was taken.');
      } else {
        setProviderPaymentPending(true);
        setError('Razorpay is still processing this payment. Do not pay again until its status is confirmed.');
      }
    } catch (checkoutError) {
      setProviderPaymentPending(true);
      setError(checkoutError instanceof Error ? checkoutError.message : 'Could not verify checkout status.');
    } finally {
      setProcessing(false);
    }
  };

  const applyCoupon = async () => {
    if (!pricing?.couponsEnabled) return;
    setCouponLoading(true);
    setCouponError('');
    setAppliedCoupon(null);
    setCouponSuccessVisible(false);
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session) throw new Error('Please sign in again to apply a coupon.');

      const response = await fetch('/api/payments/validate-coupon', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: couponCode }),
      });
      const result = await response.json() as { code?: string; error?: string };
      if (!response.ok || !result.code) {
        throw new Error(result.error || 'This coupon code is invalid or inactive.');
      }
      setCouponCode(result.code);
      setAppliedCoupon({ code: result.code });
      setCouponSuccessVisible(true);
    } catch (applyError) {
      setCouponError(applyError instanceof Error ? applyError.message : 'Could not validate this coupon.');
    } finally {
      setCouponLoading(false);
    }
  };

  const startPayment = async () => {
    if (!pricing) return;
    setProcessing(true);
    setError('');
    setPaymentStatusError('');

    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session) throw new Error('Please sign in again to continue.');

      const orderResponse = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          couponCode: pricing.couponsEnabled ? appliedCoupon?.code : undefined,
          expectedAmountRupees: finalPrice,
        }),
      });
      const order = await orderResponse.json() as RazorpayOrderResponse & {
        error?: string;
        pricingChanged?: boolean;
        pricing?: CertificatePricingConfig;
      };
      if (orderResponse.status === 409 && order.pricingChanged && order.pricing) {
        setPricing(order.pricing);
        if (!order.pricing.couponsEnabled) {
          setAppliedCoupon(null);
          setCouponCode('');
          setCouponError('');
          setCouponSuccessVisible(false);
        }
        throw new Error(order.error || 'Certificate pricing was updated. Please review the refreshed amount and try again.');
      }
      if (!orderResponse.ok) throw new Error(order.error || 'Could not start payment.');

      const scriptLoaded = await loadRazorpayCheckout();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error('Payment checkout could not be loaded. Please try again.');
      }

      const razorpayCheckout = new window.Razorpay({
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        name: 'InternJourneys',
        description: 'Certificate fee',
        order_id: order.orderId,
        handler: async (response: RazorpaySuccessResponse) => {
          setCheckoutOpen(false);
          const attempt = { response, accessToken: session.access_token };
          setPendingVerification(attempt);
          await confirmCapturedPayment(attempt);
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: '',
        },
        theme: { color: '#0f172a' },
        modal: {
          ondismiss: () => {
            setCheckoutOpen(false);
            void resolveCheckout(order.orderId, session.access_token);
          },
        },
      });

      razorpayCheckout.on('payment.failed', (response) => {
        setCheckoutOpen(false);
        setError(
          response.error?.description ||
          response.error?.reason ||
          'Razorpay reported a failed payment attempt. You may retry in Checkout.'
        );
      });

      razorpayCheckout.open();
      setCheckoutOpen(true);
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : 'Could not confirm payment.');
    } finally {
      setProcessing(false);
    }
  };

  const activeCoupon = pricing?.couponsEnabled ? appliedCoupon : null;
  const finalPrice = pricing
    ? calculatePayableRupees(pricing.basePriceRupees, Boolean(activeCoupon))
    : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col antialiased">
      <DashboardNavbar />

      <AnimatePresence>
        {couponSuccessVisible && activeCoupon && pricing && (
          <motion.div
            key={`coupon-success-${activeCoupon.code}`}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.96 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.96 }}
            transition={prefersReducedMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 340, damping: 24 }}
            className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex justify-center px-4"
          >
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-xl shadow-emerald-950/10"
            >
              <motion.div
                initial={prefersReducedMotion ? false : { scale: 0.5, rotate: -24 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={prefersReducedMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 420, damping: 14, delay: 0.08 }}
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"
              >
                <CheckCircle2 className="h-6 w-6" />
              </motion.div>
              <div className="min-w-0 flex-1">
                <p className="font-extrabold text-emerald-800">Coupon Applied</p>
                <p className="mt-0.5 text-sm font-bold text-slate-800">
                  ₹{pricing.couponDiscountRupees} OFF with {activeCoupon.code}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Total payable is now ₹{pricing.discountedPriceRupees}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCouponSuccessVisible(false)}
                aria-label="Dismiss coupon congratulations message"
                className="-mr-1 -mt-1 rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="main-content" className="mx-auto w-full max-w-xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {/* Top Minimal Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard/certifications"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition-colors hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Certificate</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-600 shadow-2xs">
            <Lock className="h-3 w-3 text-emerald-600" />
            <span>Secured by Razorpay</span>
          </div>
        </div>

        {/* Single Centered Premium Checkout Card */}
        <section className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-lg shadow-slate-200/60">
          {/* Dark Executive Header */}
          <div className="bg-slate-900 px-6 py-6 text-white sm:px-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Certificate Checkout
                </p>
                <h1 className="mt-1 text-lg font-extrabold tracking-tight sm:text-xl">
                  {user?.domain ? `${user.domain} Certificate` : 'Completion Certificate Fee'}
                </h1>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-slate-200">
                <CreditCard className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-5 flex items-baseline gap-2.5 border-t border-white/10 pt-4">
              {pricing && finalPrice !== null ? (
                <>
                  <span className="text-4xl font-black tracking-tight">₹{finalPrice}</span>
                  {activeCoupon && (
                    <span className="text-sm font-semibold text-slate-400 line-through">
                      ₹{pricing.basePriceRupees}
                    </span>
                  )}
                  <span className="text-xs font-medium text-slate-400">INR · One-time fee</span>
                </>
              ) : (
                <div className="flex items-center gap-3 py-1" aria-label="Loading fee">
                  <div className="h-9 w-20 animate-pulse rounded-lg bg-white/15" />
                  <span className="text-xs font-medium text-slate-400">Loading current fee...</span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            {/* Price Breakdown */}
            <div className="space-y-2.5 text-xs font-medium">
              {pricing && finalPrice !== null ? (
                <>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Certificate issuance fee</span>
                    <span className="font-semibold text-slate-900">₹{pricing.basePriceRupees}</span>
                  </div>
                  {pricing.couponsEnabled && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Coupon discount</span>
                      <span className={activeCoupon ? 'font-bold text-emerald-600' : 'text-slate-400'}>
                        {activeCoupon ? `−₹${pricing.couponDiscountRupees}` : '₹0'}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm font-extrabold text-slate-900">
                    <span>Total payable</span>
                    <span>₹{finalPrice}</span>
                  </div>
                </>
              ) : (
                <div className="space-y-2.5 py-1">
                  <div className="flex items-center justify-between">
                    <span className="h-3.5 w-36 animate-pulse rounded bg-slate-200" />
                    <span className="h-3.5 w-12 animate-pulse rounded bg-slate-200" />
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="h-4 w-24 animate-pulse rounded bg-slate-200" />
                    <span className="h-4 w-12 animate-pulse rounded bg-slate-200" />
                  </div>
                </div>
              )}
            </div>

            {/* Inline Promo / Coupon Code (shown only for 199 and 149 pricing modes after pricing loads) */}
            {pricing?.couponsEnabled && (
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="certificate-coupon" className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                    <Tag className="h-3.5 w-3.5 text-slate-400" />
                    <span>Promo / Coupon Code</span>
                  </label>
                  {activeCoupon && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                      ₹{pricing.couponDiscountRupees} OFF Active
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    id="certificate-coupon"
                    value={couponCode}
                    onChange={(event) => {
                      setCouponCode(event.target.value);
                      setAppliedCoupon(null);
                      setCouponError('');
                      setCouponSuccessVisible(false);
                    }}
                    autoCapitalize="characters"
                    autoComplete="off"
                    maxLength={40}
                    placeholder="Enter coupon code"
                    disabled={processing || couponLoading || checkoutOpen || paymentCompleted}
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    disabled={processing || couponLoading || checkoutOpen || paymentCompleted || !couponCode.trim()}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    {couponLoading ? 'Checking…' : activeCoupon ? 'Applied' : 'Apply'}
                  </button>
                </div>
                {activeCoupon && (
                  <p role="status" className="text-xs font-semibold text-emerald-700">
                    Coupon {activeCoupon.code} applied — you saved ₹{pricing.couponDiscountRupees}.
                  </p>
                )}
                {couponError && (
                  <p role="alert" className="text-xs font-semibold text-rose-700">
                    {couponError}
                  </p>
                )}
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {error}
              </p>
            )}

            {/* Payment CTA / Status */}
            {paymentCompleted ? (
              <div className="space-y-3">
                <div
                  role="status"
                  className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-bold text-emerald-800"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>Payment Successful</span>
                </div>
                <Link
                  href="/dashboard/certifications"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white transition hover:bg-slate-800"
                >
                  <span>Go to Certificate</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : paymentStatusLoading || !pricing || finalPrice === null ? (
              <div role="status" className="flex items-center justify-center gap-2 py-3 text-xs font-semibold text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Checking payment status...</span>
              </div>
            ) : paymentStatusError ? (
              <div className="space-y-3">
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  {paymentStatusError}
                </p>
                <p className="text-[11px] text-slate-500">
                  Payment status is unknown. Checkout is paused to prevent duplicate charges until confirmed.
                </p>
                <button
                  type="button"
                  onClick={refreshPaymentStatus}
                  disabled={paymentStatusLoading}
                  className="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Retry Status Check
                </button>
              </div>
            ) : providerPaymentPending ? (
              <div className="space-y-3">
                <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                  Razorpay is still processing a payment attempt. Do not pay again yet.
                </p>
                <button
                  type="button"
                  onClick={checkPreviousPayment}
                  disabled={paymentStatusLoading}
                  className="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Check Payment Status Again
                </button>
              </div>
            ) : pendingVerification ? (
              <button
                type="button"
                onClick={() => confirmCapturedPayment(pendingVerification)}
                disabled={processing}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                <span>{processing ? 'Verifying payment...' : 'Retry Verification — Do Not Pay Again'}</span>
              </button>
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={startPayment}
                  disabled={processing}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D61FF] px-5 py-3.5 text-sm font-extrabold text-white shadow-md shadow-blue-500/20 transition hover:bg-[#1650D4] disabled:cursor-wait disabled:opacity-60"
                >
                  {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <IndianRupee className="h-4 w-4" />}
                  <span>
                    {processing
                      ? 'Processing...'
                      : `Pay ₹${finalPrice}${user?.name ? ` · ${user.name.split(' ')[0]}` : ''}`}
                  </span>
                  {!processing && <ArrowRight className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={checkPreviousPayment}
                  disabled={processing}
                  className="w-full py-1.5 text-center text-[11px] font-bold text-slate-500 transition hover:text-slate-900 disabled:opacity-60"
                >
                  Already paid? Check recent payment status
                </button>
              </div>
            )}

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Preview and download unlock automatically once payment and all required tasks are verified.
              </span>
            </div>

            <p className="text-center text-[11px] leading-relaxed text-slate-400">
              By continuing, you agree to our{' '}
              <Link href="/terms-and-conditions" className="font-semibold text-slate-600 hover:underline">
                Terms
              </Link>
              ,{' '}
              <Link href="/refund-policy" className="font-semibold text-slate-600 hover:underline">
                Refund Policy
              </Link>
              , and{' '}
              <Link href="/privacy-policy" className="font-semibold text-slate-600 hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
