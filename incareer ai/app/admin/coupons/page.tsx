'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Check, ChevronLeft, ChevronRight, Pencil, Plus, TicketPercent } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { supabase } from '@/lib/supabase/client';
import { DEFAULT_CERTIFICATE_PRICING, type CertificatePricingConfig } from '@/lib/payments/coupon';

interface Coupon {
  id: string;
  code: string;
  creator_name: string;
  is_active: boolean;
  successfulPayments: number;
}

interface CouponUsage {
  id: string;
  student_email: string | null;
  studentName: string;
  amount: number;
  currency: string;
  status: string;
  paid_at: string | null;
  provider_payment_id: string | null;
}

interface CouponDetails {
  coupon: Pick<Coupon, 'id' | 'code' | 'creator_name' | 'is_active'>;
  payments: CouponUsage[];
  total: number;
  page: number;
  pageSize: number;
}

async function getAccessToken() {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!session) throw new Error('Your administrator session has expired. Please sign in again.');
  return session.access_token;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [creatorName, setCreatorName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [details, setDetails] = useState<CouponDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [pricing, setPricing] = useState<CertificatePricingConfig>(DEFAULT_CERTIFICATE_PRICING);

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = await getAccessToken();
      const response = await fetch('/api/admin/coupons', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const result = await response.json() as { coupons?: Coupon[]; error?: string };
      if (!response.ok) throw new Error(result.error || 'Could not load coupons.');
      setCoupons(result.coupons || []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load coupons.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCoupons();
    void fetch('/api/payments/pricing', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CertificatePricingConfig | null) => {
        if (data && typeof data.basePriceRupees === 'number') setPricing(data);
      })
      .catch(() => {});
  }, [loadCoupons]);

  const loadDetails = async (id: string, page = 1) => {
    setDetailsLoading(true);
    setError('');
    try {
      const token = await getAccessToken();
      const response = await fetch(`/api/admin/coupons?id=${encodeURIComponent(id)}&page=${page}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const result = await response.json() as CouponDetails & { error?: string };
      if (!response.ok) throw new Error(result.error || 'Could not load coupon payments.');
      setDetails(result);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load coupon payments.');
    } finally {
      setDetailsLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setCode('');
    setCreatorName('');
    setIsActive(true);
    setError('');
    setNotice('');
  };

  const editCoupon = (coupon: Coupon) => {
    setEditingId(coupon.id);
    setCode(coupon.code);
    setCreatorName(coupon.creator_name);
    setIsActive(coupon.is_active);
    setError('');
    setNotice('');
  };

  const saveCoupon = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const token = await getAccessToken();
      const response = await fetch('/api/admin/coupons', {
        method: editingId ? 'PATCH' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: editingId || undefined,
          code,
          creatorName,
          isActive,
        }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || 'Could not save coupon.');
      setNotice(editingId ? 'Coupon updated.' : 'Coupon created.');
      setCode('');
      setCreatorName('');
      setIsActive(true);
      setEditingId(null);
      await loadCoupons();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save coupon.');
    } finally {
      setSaving(false);
    }
  };

  const lastPage = details ? Math.max(1, Math.ceil(details.total / details.pageSize)) : 1;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        icon={TicketPercent}
        badge="Marketing Management"
        title="Coupons"
        subtitle="Manage creator codes and track verified certificate payments attributed to each code."
      />

      <div className={`rounded-2xl border px-4 py-3 text-xs font-semibold ${
        pricing.couponsEnabled
          ? 'border-indigo-200 bg-indigo-50 text-indigo-800'
          : 'border-amber-200 bg-amber-50 text-amber-800'
      }`}>
        {pricing.couponsEnabled
          ? `Active Pricing Mode: ₹${pricing.basePriceRupees} — All active coupon codes currently give ₹${pricing.couponDiscountRupees} OFF (₹${pricing.discountedPriceRupees} final).`
          : `Active Pricing Mode: ₹${pricing.basePriceRupees} (No Coupon Code) — The coupon input is currently hidden from students; your coupon codes remain saved for when you switch back to ₹199 or ₹149.`}
      </div>

      {error && <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</p>}
      {notice && <p role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">{notice}</p>}

      <div className="grid gap-6 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.5fr)]">
        <form onSubmit={saveCoupon} className="h-fit space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <div className="flex items-center gap-2">
            {editingId ? <Pencil className="h-5 w-5 text-indigo-600" /> : <Plus className="h-5 w-5 text-indigo-600" />}
            <h2 className="text-lg font-extrabold text-slate-900">{editingId ? 'Edit coupon' : 'Create coupon'}</h2>
          </div>
          <div>
            <label htmlFor="coupon-code" className="mb-1 block text-xs font-bold text-slate-700">Unique coupon code</label>
            <input
              id="coupon-code"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              required
              minLength={3}
              maxLength={40}
              pattern="[A-Za-z0-9][A-Za-z0-9_-]{2,39}"
              placeholder="BHUVAN100"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold uppercase text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label htmlFor="coupon-creator" className="mb-1 block text-xs font-bold text-slate-700">Content creator name</label>
            <input
              id="coupon-creator"
              value={creatorName}
              onChange={(event) => setCreatorName(event.target.value)}
              required
              maxLength={100}
              placeholder="Creator name"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          {editingId && (
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Coupon is active
            </label>
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60">
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create coupon'}
            </button>
            {editingId && <button type="button" onClick={resetForm} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">Cancel</button>}
          </div>
          <p className="text-xs leading-5 text-slate-500">Codes have unlimited use. Usage is counted only after a certificate payment is verified as completed.</p>
        </form>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
          <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
            <h2 className="text-lg font-extrabold text-slate-900">All coupon codes</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3">Code / creator</th>
                  <th className="px-5 py-3">Successful payments</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-5 py-4">
                      <p className="font-mono text-sm font-extrabold text-slate-900">{coupon.code}</p>
                      <p className="mt-1 text-xs text-slate-500">{coupon.creator_name}</p>
                    </td>
                    <td className="px-5 py-4 text-sm font-bold text-slate-800">{coupon.successfulPayments.toLocaleString('en-IN')}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${coupon.is_active ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-100 text-slate-500'}`}>
                        {coupon.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => void loadDetails(coupon.id)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">Payments</button>
                        <button type="button" onClick={() => editCoupon(coupon)} aria-label={`Edit ${coupon.code}`} className="rounded-lg border border-indigo-100 p-2 text-indigo-700 hover:bg-indigo-50"><Pencil className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && coupons.length === 0 && (
                  <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-500">No coupon codes yet.</td></tr>
                )}
                {loading && <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-500">Loading coupons…</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {details && (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">{details.coupon.code} payments</h2>
              <p className="text-xs text-slate-500">{details.coupon.creator_name} · {details.total.toLocaleString('en-IN')} successful payments</p>
            </div>
            <button type="button" onClick={() => setDetails(null)} className="text-xs font-bold text-slate-500 hover:text-slate-900">Close</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3">Student</th><th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Amount</th><th className="px-5 py-3">Paid at</th>
                  <th className="px-5 py-3">Payment ID</th><th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {details.payments.map((payment) => (
                  <tr key={payment.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-5 py-3 text-sm font-semibold text-slate-800">{payment.studentName}</td>
                    <td className="px-5 py-3 text-sm text-slate-600">{payment.student_email || '—'}</td>
                    <td className="px-5 py-3 text-sm font-bold text-slate-800">₹{Number(payment.amount).toLocaleString('en-IN')}</td>
                    <td className="px-5 py-3 text-xs text-slate-600">{payment.paid_at ? new Date(payment.paid_at).toLocaleString('en-IN') : '—'}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">{payment.provider_payment_id || '—'}</td>
                    <td className="px-5 py-3"><span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700"><Check className="h-3.5 w-3.5" />{payment.status}</span></td>
                  </tr>
                ))}
                {!detailsLoading && details.payments.length === 0 && <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-slate-500">No successful payments recorded for this coupon.</td></tr>}
                {detailsLoading && <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-slate-500">Loading payments…</td></tr>}
              </tbody>
            </table>
          </div>
          {details.total > details.pageSize && (
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
              <span className="text-xs text-slate-500">Page {details.page} of {lastPage}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => void loadDetails(details.coupon.id, details.page - 1)} disabled={details.page <= 1 || detailsLoading} aria-label="Previous page" className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                <button type="button" onClick={() => void loadDetails(details.coupon.id, details.page + 1)} disabled={details.page >= lastPage || detailsLoading} aria-label="Next page" className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
