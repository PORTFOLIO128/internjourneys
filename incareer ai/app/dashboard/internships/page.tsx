'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  Circle,
  Download,
  Loader2,
  LockKeyhole,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { DashboardNavbar } from '@/components/layout/DashboardNavbar';
import { errorMessage } from '@/lib/errorMessage';
import {
  advanceStudentToNextDomain,
  getActiveDomains,
  getStudentInternships,
  issueCertificateForCurrentStudent,
  type StudentInternshipRecord,
} from '@/lib/supabase/queries';
import type { StudentCertificateAccess } from '@/lib/types';
import type { DomainRow } from '@/lib/supabase/types';
import { useAuth } from '@/lib/authContext';
import {
  DEFAULT_CERTIFICATE_PRICING,
  type CertificatePricingConfig,
} from '@/lib/payments/coupon';

export default function StudentInternshipsPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [internships, setInternships] = useState<StudentInternshipRecord[]>([]);
  const [domains, setDomains] = useState<DomainRow[]>([]);
  const [certificateAccess, setCertificateAccess] = useState<StudentCertificateAccess | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingDomainId, setSubmittingDomainId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [pricing, setPricing] = useState<CertificatePricingConfig | null>(null);

  const loadPage = useCallback(async () => {
    setLoading(true);
    try {
      const [studentInternships, activeDomains, access, pricingRes] = await Promise.all([
        getStudentInternships(),
        getActiveDomains(),
        issueCertificateForCurrentStudent(),
        fetch(`/api/payments/pricing?t=${Date.now()}`, {
          cache: 'no-store',
          headers: { Pragma: 'no-cache' },
        }).catch(() => null),
      ]);
      if (pricingRes && pricingRes.ok) {
        const livePricing = await pricingRes.json() as CertificatePricingConfig;
        if (typeof livePricing.basePriceRupees === 'number') setPricing(livePricing);
      } else {
        setPricing((prev) => prev ?? DEFAULT_CERTIFICATE_PRICING);
      }
      setInternships(studentInternships);
      setDomains(activeDomains);
      setCertificateAccess(access);
      setError('');
    } catch (loadError) {
      console.error('Could not load student internships:', loadError);
      setError(errorMessage(loadError, 'Could not load your internships.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  const currentEnrollment = internships[0];
  const certificateIssued = certificateAccess?.eligible === true
    && certificateAccess.certificate?.status === 'ISSUED';
  const currentCertificateIssued = certificateIssued
    && certificateAccess?.tasks_complete === true
    && certificateAccess.payment_completed === true
    && certificateAccess.required_task_count > 0;
  const canAdvance = Boolean(currentEnrollment && currentCertificateIssued);
  const enrolledDomainIds = new Set(internships.map((internship) => internship.domain_id).filter(Boolean));
  const availableDomains = domains.filter((domain) => !enrolledDomainIds.has(domain.id));
  const verifiedTaskCount = certificateAccess?.verified_task_count || 0;
  const requiredTaskCount = certificateAccess?.required_task_count || 0;

  const startDomain = async (domainId: string) => {
    setSubmittingDomainId(domainId);
    setError('');
    try {
      await advanceStudentToNextDomain(domainId);
      await refreshUser();
      router.push('/dashboard');
    } catch (advanceError) {
      console.error('Could not advance to the next domain:', advanceError);
      setError(errorMessage(advanceError, 'Could not start this domain.'));
      await loadPage();
    } finally {
      setSubmittingDomainId(null);
    }
  };

  const steps = [
    {
      title: 'Complete every required task',
      detail: requiredTaskCount
        ? `${verifiedTaskCount} of ${requiredTaskCount} tasks verified`
        : 'Finish and submit the tasks in your current domain',
      complete: certificateAccess?.tasks_complete === true && requiredTaskCount > 0,
    },
    {
      title: pricing ? `Pay ₹${pricing.basePriceRupees} for this domain` : 'Pay certificate fee for this domain',
      detail: 'The certificate fee is charged separately for each domain',
      complete: certificateAccess?.payment_completed === true,
    },
    {
      title: 'Receive your certificate',
      detail: 'Your verified certificate unlocks the next domain automatically',
      complete: currentCertificateIssued,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <DashboardNavbar />
      <main id="main-content" className="mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <BriefcaseBusiness className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wide text-blue-700">Student workspace</p>
              <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">My Internships</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                {!pricing
                  ? 'Finish your current domain, complete the certificate fee payment, and receive your certificate to unlock another domain. No application or admin approval is needed.'
                  : pricing.couponsEnabled
                    ? `Finish your current domain, pay its ₹${pricing.basePriceRupees} certificate fee, or enter a valid coupon code for ₹${pricing.couponDiscountRupees} off (₹${pricing.discountedPriceRupees} total), and receive your certificate to unlock another domain. No application or admin approval is needed.`
                    : `Finish your current domain, pay its ₹${pricing.basePriceRupees} certificate fee, and receive your certificate to unlock another domain. No application or admin approval is needed.`}
              </p>
            </div>
          </div>
        </section>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
            {error}
          </p>
        )}

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Unlock your next domain</h2>
              <p className="mt-1 text-sm text-slate-600">
                All three requirements are checked securely before a new enrollment is created.
              </p>
            </div>
            {currentEnrollment && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-blue-800">
                <Sparkles className="h-3.5 w-3.5" />
                Current: {currentEnrollment.domain_name || 'Internship domain'}
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center gap-2 py-8 text-sm font-semibold text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Checking your progress...
            </div>
          ) : currentEnrollment ? (
            <>
              <div className="grid gap-3 md:grid-cols-3">
                {steps.map((step, index) => {
                  const StepIcon = step.complete ? CheckCircle2 : Circle;
                  return (
                    <div
                      key={step.title}
                      className={`rounded-2xl border p-4 ${
                        step.complete ? 'border-emerald-200 bg-emerald-50/70' : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <StepIcon className={`h-5 w-5 shrink-0 ${step.complete ? 'text-emerald-600' : 'text-slate-400'}`} />
                        <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-400">Step {index + 1}</span>
                      </div>
                      <h3 className="mt-3 text-sm font-extrabold text-slate-900">{step.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{step.detail}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
                <p className="text-sm font-semibold text-indigo-950">
                  {currentCertificateIssued
                    ? 'Your certificate is ready. Choose a new domain below.'
                    : 'Complete the steps above to unlock domain selection.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/dashboard/tasks"
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-white px-4 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-50"
                  >
                    View tasks <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/dashboard/certifications"
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-800"
                  >
                    <Award className="h-4 w-4" /> Certificate & payment
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
              You do not have a current domain enrollment. Choose your first internship from the{' '}
              <Link href="/internships" className="font-bold text-blue-700 underline">internship directory</Link>.
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
          <h2 className="mb-4 text-lg font-extrabold text-slate-900">Enrollment history</h2>
          {loading ? (
            <div className="flex items-center gap-2 py-6 text-sm font-semibold text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading history...
            </div>
          ) : internships.length ? (
            <div className="space-y-3">
              {internships.map((internship, index) => {
                const isCurrent = index === 0;
                const domainName = internship.domain_name || 'Internship domain';
                return (
                  <article
                    key={internship.id}
                    className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                      isCurrent ? 'border-blue-300 bg-blue-50/70' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div>
                      <h3 className="font-extrabold text-slate-900">{domainName}</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Started {new Date(`${internship.start_date}T00:00:00`).toLocaleDateString()}
                        {isCurrent ? ' · Current domain' : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold ${
                        internship.status === 'ACTIVE' ? 'bg-blue-100 text-blue-800' :
                        internship.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {internship.status}
                      </span>
                      {internship.certificate_status === 'ISSUED' ? (
                        <Link
                          href={`/dashboard/certifications?enrollmentId=${encodeURIComponent(internship.id)}`}
                          className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-extrabold text-white transition hover:bg-indigo-800"
                        >
                          <Download className="h-3.5 w-3.5" />
                          View / download certificate
                        </Link>
                      ) : (
                        <span className="text-xs font-semibold text-slate-500">
                          {internship.certificate_status === 'REVOKED' ? 'Certificate unavailable' : 'Certificate not issued'}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-600">No internship history yet.</p>
          )}
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-xl font-extrabold text-slate-900">Available domains</h2>
            <p className="mt-1 text-sm text-slate-600">
              {canAdvance
                ? 'Select a domain to start it now.'
                : 'Domains unlock once your current certificate has been issued.'}
            </p>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading available domains...
            </div>
          ) : availableDomains.length ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {availableDomains.map((domain, index) => (
                <article key={domain.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold ${
                    ['bg-violet-100 text-violet-700', 'bg-cyan-100 text-cyan-700', 'bg-amber-100 text-amber-700'][index % 3]
                  }`}>
                    {domain.name.slice(0, 1)}
                  </div>
                  <h3 className="font-extrabold text-slate-900">{domain.name}</h3>
                  <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-relaxed text-slate-600">{domain.short_description}</p>
                  <p className="mt-3 text-[11px] font-semibold text-slate-500">
                    {domain.duration_label || `${domain.duration_weeks} weeks`} · {domain.level}
                  </p>
                  <button
                    type="button"
                    disabled={!canAdvance || submittingDomainId !== null}
                    onClick={() => void startDomain(domain.id)}
                    className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-700 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                  >
                    {submittingDomainId === domain.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : canAdvance ? (
                      <ArrowRight className="h-4 w-4" />
                    ) : (
                      <LockKeyhole className="h-4 w-4" />
                    )}
                    {submittingDomainId === domain.id ? 'Starting domain...' : canAdvance ? 'Start this domain' : 'Certificate required'}
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              You have enrolled in every currently available domain.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
