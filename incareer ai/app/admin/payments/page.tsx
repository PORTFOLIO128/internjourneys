'use client';

import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  IndianRupee,
  Search,
  CalendarDays,
  Check,
  RotateCcw,
  Clock3,
  XCircle,
  SlidersHorizontal,
  TicketPercent,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminPayment } from '@/lib/types';
import { getAdminPayments, updatePaymentStatus } from '@/lib/supabase/queries';
import { errorMessage } from '@/lib/errorMessage';
import { supabase } from '@/lib/supabase/client';
import {
  CERTIFICATE_PRICING_OPTIONS,
  type CertificateBasePrice,
  type CertificatePricingConfig,
} from '@/lib/payments/coupon';

type PaymentFilter = 'All' | AdminPayment['status'];
const PAGE_SIZE = 50;

function indiaDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

const statusStyles: Record<AdminPayment['status'], string> = {
  Completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-100 text-amber-700 border-amber-200',
  Failed: 'bg-rose-100 text-rose-700 border-rose-200',
  Refunded: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [filter, setFilter] = useState<PaymentFilter>('Completed');
  const [dateScope, setDateScope] = useState<'exact' | 'all'>('exact');
  const [dateValue, setDateValue] = useState('');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [summary, setSummary] = useState({
    totalCount: 0,
    completedCount: 0,
    pendingCount: 0,
    completedAmount: 0,
    pendingAmount: 0,
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const [pricingLoading, setPricingLoading] = useState(true);
  const [pricingSaving, setPricingSaving] = useState(false);
  const [activePricing, setActivePricing] = useState<CertificatePricingConfig | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<CertificateBasePrice>(199);
  const [pricingError, setPricingError] = useState<string | null>(null);
  const [pricingNotice, setPricingNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadPricing = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;
        const response = await fetch('/api/admin/payment-settings', {
          headers: { Authorization: `Bearer ${session.access_token}` },
          cache: 'no-store',
        });
        const result = await response.json() as { pricing?: CertificatePricingConfig; error?: string };
        if (!response.ok || !result.pricing) {
          throw new Error(result.error || 'Could not load payment control settings.');
        }
        if (active) {
          setActivePricing(result.pricing);
          setSelectedPrice(result.pricing.basePriceRupees);
        }
      } catch (err: unknown) {
        if (active) setPricingError(errorMessage(err, 'Could not load payment control settings.'));
      } finally {
        if (active) setPricingLoading(false);
      }
    };
    void loadPricing();
    return () => {
      active = false;
    };
  }, []);

  const savePricingSetting = async (priceToSave: CertificateBasePrice) => {
    setPricingSaving(true);
    setPricingError(null);
    setPricingNotice(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Your administrator session expired. Please sign in again.');
      const response = await fetch('/api/admin/payment-settings', {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ basePriceRupees: priceToSave }),
      });
      const result = await response.json() as { pricing?: CertificatePricingConfig; error?: string };
      if (!response.ok || !result.pricing) {
        throw new Error(result.error || 'Could not update payment pricing.');
      }
      setActivePricing(result.pricing);
      setSelectedPrice(result.pricing.basePriceRupees);
      setPricingNotice(`Live certificate fee updated to ${result.pricing.label}.`);
    } catch (err: unknown) {
      setPricingError(errorMessage(err, 'Could not update payment pricing.'));
    } finally {
      setPricingSaving(false);
    }
  };

  useEffect(() => {
    if (dateScope === 'exact' && !dateValue) {
      setDateValue(indiaDateKey());
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setPayments([]);
      setError(null);
      setHasMore(false);
      setSummary({
        totalCount: 0,
        completedCount: 0,
        pendingCount: 0,
        completedAmount: 0,
        pendingAmount: 0,
      });
      try {
        const result = await getAdminPayments({
          date: dateScope === 'all' ? null : dateValue,
          status: filter === 'All' ? null : filter,
          search: searchQuery.trim(),
          limit: PAGE_SIZE,
          offset: page * PAGE_SIZE,
        });
        if (active) {
          setPayments(result.payments);
          setHasMore(result.hasMore);
          setSummary(result.summary);
        }
      } catch (err: unknown) {
        if (!active) return;
        console.error('Could not fetch admin payments from Supabase:', err);
        setError(errorMessage(err, 'Could not load payments.'));
      } finally {
        if (active) setLoading(false);
      }
    }, searchQuery ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [dateScope, dateValue, filter, page, refreshKey, searchQuery]);

  const updateStatus = async (id: string, status: AdminPayment['status']) => {
    setSavingId(id);
    try {
      await updatePaymentStatus(id, status);
      setPage(0);
      setRefreshKey((current) => current + 1);
    } catch (err: unknown) {
      console.error('API update payment notice:', err);
      alert(errorMessage(err, `Could not update payment status to ${status}.`));
    } finally {
      setSavingId(null);
    }
  };

  const completedSum = summary.completedAmount;
  const pendingSum = summary.pendingAmount;
  const totalTransactions = summary.totalCount;
  const pendingPayments = summary.pendingCount;
  const firstItemNumber = summary.totalCount === 0 ? 0 : page * PAGE_SIZE + 1;
  const lastItemNumber = Math.min((page + 1) * PAGE_SIZE, summary.totalCount);

  const filters: PaymentFilter[] = ['All', 'Completed', 'Pending', 'Failed', 'Refunded'];

  return (
    <div className="space-y-8">
      <AdminPageHeader
        icon={CreditCard}
        badge="Financial Management"
        title="Payments"
        subtitle={`Showing ${firstItemNumber}–${lastItemNumber} of ${summary.totalCount} matching payments.`}
        action={
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search by name, ID or purpose..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(0);
              }}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 text-xs text-slate-900 outline-none transition-all"
            />
          </div>
        }
      />

      {/* Payment Control: Admin Certificate Price Tiers */}
      <section aria-label="Payment control settings" className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Payment Control · Certificate Price</h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                Choose one of the 4 live pricing modes. Changes apply safely to new checkouts without affecting in-flight payments.
              </p>
            </div>
          </div>
          {activePricing && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Live: ₹{activePricing.basePriceRupees}
              {activePricing.couponsEnabled ? ` (₹${activePricing.couponDiscountRupees} OFF coupon)` : ' (No coupon)'}
            </span>
          )}
        </div>

        {pricingError && (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {pricingError}
          </div>
        )}
        {pricingNotice && (
          <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
            {pricingNotice}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {CERTIFICATE_PRICING_OPTIONS.map((option) => {
            const isSelected = selectedPrice === option.basePriceRupees;
            const isLive = activePricing?.basePriceRupees === option.basePriceRupees;
            return (
              <button
                key={option.basePriceRupees}
                type="button"
                disabled={pricingLoading || pricingSaving}
                onClick={() => setSelectedPrice(option.basePriceRupees)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-100'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                } disabled:opacity-60`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xl font-black tracking-tight text-slate-900">
                      ₹{option.basePriceRupees}
                    </span>
                    {isLive && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs font-extrabold text-slate-800">{option.label}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{option.description}</p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-bold">
                  <TicketPercent className={`h-3.5 w-3.5 ${option.couponsEnabled ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span className={option.couponsEnabled ? 'text-indigo-700' : 'text-slate-500'}>
                    {option.couponsEnabled
                      ? `Coupons give ₹${option.couponDiscountRupees} OFF`
                      : 'Coupon box hidden'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[11px] font-medium text-slate-500">
            Existing creator coupons automatically apply ₹100 OFF at ₹199 or ₹50 OFF at ₹149, and stay hidden at ₹99 / ₹49.
          </p>
          <button
            type="button"
            disabled={pricingLoading || pricingSaving || activePricing?.basePriceRupees === selectedPrice}
            onClick={() => void savePricingSetting(selectedPrice)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            {pricingSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {pricingSaving ? 'Saving...' : 'Apply Certificate Price'}
          </button>
        </div>
      </section>

      {/* Payment summary */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-card">
          <div className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 inline-flex">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-600">₹{completedSum.toLocaleString('en-IN')}</div>
          <div className="text-xs font-semibold text-slate-500 mt-1">Collected in matching records</div>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-card">
          <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-100 text-amber-600 inline-flex">
            <Clock3 className="w-5 h-5" />
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-amber-600">₹{pendingSum.toLocaleString('en-IN')}</div>
          <div className="text-xs font-semibold text-slate-500 mt-1">Outstanding in matching records</div>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-card">
          <div className="p-2.5 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 inline-flex">
            <CreditCard className="w-5 h-5" />
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-indigo-600">{totalTransactions}</div>
          <div className="text-xs font-semibold text-slate-500 mt-1">Matching Transactions</div>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-card">
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 text-slate-600 inline-flex">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">{pendingPayments}</div>
          <div className="text-xs font-semibold text-slate-500 mt-1">Pending matching payments</div>
        </div>
      </div>

      <section aria-label="Filter payments by date" className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-end">
        <label className="text-xs font-bold text-slate-600">
          Payment records
          <select
            value={dateScope}
            onChange={(event) => {
              setDateScope(event.target.value as 'exact' | 'all');
              setPage(0);
            }}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="exact">Exact payment date</option>
            <option value="all">All dates</option>
          </select>
        </label>
        <label className="text-xs font-bold text-slate-600">
          Payment date
          <input
            type="date"
            value={dateValue}
            onChange={(event) => {
              setDateValue(event.target.value);
              setPage(0);
            }}
            disabled={dateScope === 'all'}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 disabled:bg-slate-50"
          />
        </label>
        <p className="flex items-center gap-2 text-xs font-medium text-slate-500 sm:col-span-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-indigo-600" />
          {dateScope === 'all' ? 'Showing payments from all dates.' : `Showing payments created on ${dateValue || 'the selected date'}.`}
        </p>
      </section>

      {/* Filter tabs */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => {
              setFilter(f);
              setPage(0);
              if (f === 'All') setDateScope('all');
            }}
            className={`flex min-h-11 items-center justify-center rounded-xl border px-3 py-2 text-xs font-bold transition-colors sm:px-4 ${
              filter === f
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-card overflow-hidden">
        <div role="region" aria-label="Payment records table; scroll horizontally to view all columns" tabIndex={0} className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider font-bold text-slate-400">
                <th className="pb-3 pr-4">Student</th>
                <th className="pb-3 pr-4">Purpose</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Amount</th>
                <th className="pb-3 pr-4">Transaction</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 pr-4">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{p.studentName}</p>
                      <p className="text-[11px] font-mono text-slate-500 font-medium">{p.internId}</p>
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-xs font-semibold text-slate-700 max-w-[220px]">{p.purpose}</td>
                  <td className="py-3.5 pr-4 text-xs text-slate-500 whitespace-nowrap">{p.date}</td>
                  <td className="py-3.5 pr-4 text-sm font-extrabold text-slate-900">₹{p.amount}</td>
                  <td className="py-3.5 pr-4 text-xs font-mono text-slate-500">{p.transactionId ?? '—'}</td>
                  <td className="py-3.5 pr-4">
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${statusStyles[p.status]}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {(p.status === 'Pending' || p.status === 'Failed') && p.purpose !== 'Certificate fee' && (
                        <button
                          onClick={() => updateStatus(p.id, 'Completed')}
                          disabled={savingId === p.id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          {savingId === p.id ? 'Saving...' : 'Mark Paid'}
                        </button>
                      )}
                      {p.status === 'Pending' && p.purpose === 'Certificate fee' && (
                        <span className="text-xs font-medium text-slate-500">Awaiting provider confirmation</span>
                      )}
                      {p.status === 'Failed' && p.purpose === 'Certificate fee' && (
                        <span className="text-xs font-medium text-rose-600">
                          {p.transactionId?.startsWith('order_')
                            ? 'Checkout closed before payment attempt'
                            : 'Provider confirmed failure'}
                        </span>
                      )}
                      {p.status === 'Completed' && (
                        <button
                          onClick={() => updateStatus(p.id, 'Refunded')}
                          disabled={savingId === p.id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition-colors disabled:opacity-50"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Refund
                        </button>
                      )}
                      {p.status === 'Pending' && p.purpose !== 'Certificate fee' && (
                        <button
                          onClick={() => updateStatus(p.id, 'Failed')}
                          disabled={savingId === p.id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Mark Failed
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs font-medium text-slate-400">
                    {loading ? 'Loading payments…' : error ? 'Could not load payments.' : 'No payments match your filter.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-slate-500">Showing up to {PAGE_SIZE} payment records per page.</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              disabled={page === 0 || loading}
              className="min-h-10 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="inline-flex min-h-10 items-center px-2 text-xs font-semibold text-slate-600">Page {page + 1}</span>
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={!hasMore || loading}
              className="min-h-10 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
