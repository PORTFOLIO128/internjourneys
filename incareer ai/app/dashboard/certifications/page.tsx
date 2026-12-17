'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { DashboardNavbar } from '@/components/layout/DashboardNavbar';
import { CertificateData } from '@/lib/types';
import {
  Award,
  ShieldCheck,
  Download,
  FileDown,
  AlertTriangle,
  Lock,
  Loader2,
  ArrowRight,
  IndianRupee,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Eye,
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/lib/authContext';
import { supabase } from '@/lib/supabase/client';
import {
  getIssuedCertificateForEnrollment,
  issueCertificateForCurrentStudent,
} from '@/lib/supabase/queries';
import {
  certificateFileName,
  certificatePdfFileName,
  createCertificatePdf,
  generateCertificate,
} from '@/utils/certificateGenerator';
import { certificateVerificationUrl } from '@/utils/certificateVerificationUrl';
import type { StudentCertificateAccess } from '@/lib/types';
import certificateTemplate from '@/assets/finalcert.png';
import {
  DEFAULT_CERTIFICATE_PRICING,
  formatCertificatePriceSummary,
  type CertificatePricingConfig,
} from '@/lib/payments/coupon';

function errorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) return error.message;
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message;
  }
  return fallback;
}

export default function CertificationsPage() {
  const { user: authUser } = useAuth();
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [generatingPreview, setGeneratingPreview] = useState(false);
  const [access, setAccess] = useState<StudentCertificateAccess | null>(null);
  const [historicalCertificate, setHistoricalCertificate] = useState(false);
  const [copiedVerifyLink, setCopiedVerifyLink] = useState(false);
  const [pricing, setPricing] = useState<CertificatePricingConfig | null>(null);

  const loadLivePricing = useCallback(async () => {
    try {
      const response = await fetch(`/api/payments/pricing?t=${Date.now()}`, {
        cache: 'no-store',
        headers: { Pragma: 'no-cache' },
      });
      if (!response.ok) throw new Error('Could not load pricing');
      const data = await response.json() as CertificatePricingConfig;
      if (typeof data?.basePriceRupees === 'number') {
        setPricing(data);
        return;
      }
    } catch {
      // Fallback only if pricing endpoint is unreachable.
    }
    setPricing((prev) => prev ?? DEFAULT_CERTIFICATE_PRICING);
  }, []);

  const fetchCertData = useCallback(async () => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) throw new Error('Please sign in to view your certificate.');

      const enrollmentId = new URLSearchParams(window.location.search).get('enrollmentId');
      if (enrollmentId) {
        const [data] = await Promise.all([
          getIssuedCertificateForEnrollment(enrollmentId),
          loadLivePricing(),
        ]);
        if (!data) throw new Error('No issued certificate was found for this internship.');

        setAccess(null);
        setHistoricalCertificate(true);
        setCertificate({
          id: data.id,
          certId: data.certificate_id,
          studentName: data.student_name || authUser?.name || 'Student',
          program: `${data.domain_name || 'Internship'} Internship`,
          issueDate: data.issue_date || 'Pending',
          status: 'Verified',
          endDate: data.end_date || undefined,
          verificationUrl: certificateVerificationUrl(data.certificate_id, window.location.origin),
          pdfUrl: data.file_path || undefined,
        });
        setPreviewUrl('');
        setLoadError('');
        return;
      }

      setHistoricalCertificate(false);
      const [result] = await Promise.all([
        issueCertificateForCurrentStudent(),
        loadLivePricing(),
      ]);
      setAccess(result);
      if (!result.eligible || !result.certificate) {
        setCertificate(null);
        setPreviewUrl('');
        setLoadError('');
        return;
      }

      const data = result.certificate;
      setCertificate({
        id: data.id,
        certId: data.certificate_id,
        studentName: data.student_name || authUser?.name || 'Student',
        program: `${data.domain_name || authUser?.domain || 'Internship'} Internship`,
        issueDate: data.issue_date || 'Pending',
        status: data.status === 'ISSUED' ? 'Verified' : 'Pending Payment',
        endDate: data.end_date || undefined,
        verificationUrl: certificateVerificationUrl(data.certificate_id, window.location.origin),
        pdfUrl: data.file_path || undefined,
      });
      setPreviewUrl('');
      setLoadError('');
    } catch (err: unknown) {
      console.warn('Error loading certificate info:', err);
      setCertificate(null);
      setAccess(null);
      setHistoricalCertificate(false);
      setLoadError(errorMessage(err, 'Could not load your certificate.'));
    } finally {
      setLoading(false);
    }
  }, [authUser, loadLivePricing]);

  useEffect(() => {
    void fetchCertData();
  }, [fetchCertData]);

  useEffect(() => {
    const handleFocus = () => {
      void loadLivePricing();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadLivePricing]);

  const isVerified = certificate?.status === 'Verified'
    && (historicalCertificate || access?.eligible === true);

  const createCertificateCanvas = async () => {
    if (!certificate) throw new Error('Certificate data is not available.');
    return generateCertificate(certificateTemplate.src, {
      studentName: certificate.studentName,
      domainName: certificate.program.replace(/\s+Internship$/, ''),
      issueDate: certificate.issueDate,
      certificateId: certificate.certId,
      verificationUrl: certificate.verificationUrl,
    });
  };

  const handlePreview = async () => {
    try {
      setGeneratingPreview(true);
      const canvas = await createCertificateCanvas();
      setPreviewUrl(canvas.toDataURL('image/png'));
    } catch (err: unknown) {
      setLoadError(errorMessage(err, 'Could not generate certificate preview.'));
    } finally {
      setGeneratingPreview(false);
    }
  };

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const canvas = await createCertificateCanvas();
      const link = document.createElement('a');
      link.download = certificateFileName(certificate?.studentName || 'Student');
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err: unknown) {
      alert(errorMessage(err, 'Could not download certificate image.'));
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      const canvas = await createCertificateCanvas();
      const doc = createCertificatePdf(canvas);
      doc.save(certificatePdfFileName(certificate?.studentName || 'Student'));
    } catch (err: unknown) {
      alert(errorMessage(err, 'Could not download certificate PDF.'));
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleCopyVerifyLink = async () => {
    if (!certificate?.verificationUrl) return;
    try {
      await navigator.clipboard.writeText(certificate.verificationUrl);
      setCopiedVerifyLink(true);
      window.setTimeout(() => setCopiedVerifyLink(false), 2500);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  const requiredTasks = access?.required_task_count || 0;
  const verifiedTasks = access?.verified_task_count || 0;
  const taskProgressPercent = requiredTasks > 0
    ? Math.min(100, Math.round((verifiedTasks / requiredTasks) * 100))
    : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col antialiased">
      <DashboardNavbar />

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-8">
        {/* Minimalist Header */}
        <header className="flex flex-col gap-4 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            {historicalCertificate && (
              <Link
                href="/dashboard/internships"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition-colors hover:text-slate-900"
              >
                <ArrowRight className="h-3.5 w-3.5 rotate-180" />
                <span>Back to My Internships</span>
              </Link>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-700">
                <Award className="h-3 w-3 text-[#1D61FF]" />
                <span>Verified Credential</span>
              </span>
              {certificate && isVerified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Issued</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {certificate
                ? `${certificate.program.replace(/\s+Internship$/, '')} Certificate`
                : 'Completion Certificate'}
            </h1>
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              Official verified certificate with QR authentication.
            </p>
          </div>

          {certificate && (
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Credential ID</p>
              <p className="mt-0.5 font-mono text-xs font-extrabold text-slate-900">{certificate.certId}</p>
            </div>
          )}
        </header>

        {/* Loading state */}
        {loading && (
          <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center space-y-3">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-slate-700" />
            <p className="text-xs font-semibold text-slate-500">Loading your credential...</p>
          </div>
        )}

        {/* Error state */}
        {!loading && loadError && !certificate && (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center space-y-3">
            <AlertTriangle className="mx-auto h-7 w-7 text-rose-500" />
            <p className="text-xs font-semibold text-slate-600">{loadError}</p>
            <button
              onClick={() => { setLoading(true); setLoadError(''); void fetchCertData(); }}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Minimalist Paper-Framed Locked State */}
        {!loading && !loadError && !certificate && access && (
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
            {/* Left: Clean Minimalist Certificate Paper Skeleton */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 lg:col-span-7">
              <div className="relative flex aspect-[1456/1024] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 bg-[#FAFBFC] px-6 text-center">
                {/* Subtle inner certificate frame */}
                <div className="pointer-events-none absolute inset-3 rounded-xl border border-slate-200/70" />

                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs">
                  <Lock className="h-5 w-5" />
                </div>

                <p className="relative z-10 mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  InternJourneys Credential
                </p>
                <h2 className="relative z-10 mt-1.5 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                  Certificate Preview Locked
                </h2>
                <p className="relative z-10 mt-2 max-w-sm text-xs leading-relaxed text-slate-500">
                  {access.reason === 'tasks_incomplete'
                    ? 'Payment is verified. Complete the remaining tasks to unlock your certificate.'
                    : access.reason === 'enrollment_required'
                      ? 'Enroll in an internship domain to earn a verified completion certificate.'
                      : access.reason === 'certificate_revoked'
                        ? 'This certificate is unavailable. Contact support for assistance.'
                        : 'Complete your required tasks and verify the certificate fee to unlock download.'}
                </p>

                {requiredTasks > 0 && access.reason !== 'certificate_revoked' && (
                  <div className="relative z-10 mt-6 w-full max-w-[260px] space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                      <span>Task progress</span>
                      <span className="font-bold text-slate-900">{verifiedTasks} of {requiredTasks}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-slate-900 transition-all duration-500"
                        style={{ width: `${taskProgressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Minimalist Requirements & Unlock Card */}
            <aside className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 lg:col-span-5 space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requirements</p>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900">Unlock Certificate</h2>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-xs">
                  <span className="font-semibold text-slate-700">1. Required tasks</span>
                  {access.tasks_complete ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Done
                    </span>
                  ) : (
                    <span className="font-bold text-slate-900">{verifiedTasks}/{requiredTasks}</span>
                  )}
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-xs">
                  <span className="font-semibold text-slate-700">2. Certificate fee</span>
                  {access.payment_completed ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Paid
                    </span>
                  ) : pricing ? (
                    <span className="font-bold text-amber-700">{formatCertificatePriceSummary(pricing)}</span>
                  ) : (
                    <span className="h-3.5 w-20 animate-pulse rounded bg-slate-200" />
                  )}
                </div>
              </div>

              {access.reason === 'tasks_incomplete' ? (
                <div className="space-y-3 pt-1">
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs font-medium text-emerald-900">
                    Payment received. Complete your remaining tasks to unlock instant download.
                  </p>
                  <Link
                    href="/dashboard"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-slate-800"
                  >
                    <span>Go to Tasks</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : access.reason === 'enrollment_required' ? (
                <Link
                  href="/internships"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-slate-800"
                >
                  <span>Explore Internships</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : access.reason === 'certificate_revoked' ? (
                <Link href="/help" className="inline-flex text-xs font-bold text-[#1D61FF] hover:underline">
                  Contact Support →
                </Link>
              ) : (
                <Link
                  href="/dashboard/payments?purpose=certificate"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D61FF] px-4 py-3.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#1650D4]"
                >
                  <IndianRupee className="h-4 w-4" />
                  <span>{pricing ? `Proceed to Payment · ₹${pricing.basePriceRupees}` : 'Proceed to Payment'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </aside>
          </div>
        )}

        {/* Verified Certificate View */}
        {!loading && certificate && (
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
            {/* Left: Minimalist Gallery Frame */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 lg:col-span-8 space-y-4">
              <div className="relative aspect-[1456/1024] w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#FAFBFC]">
                {previewUrl ? (
                  <Image
                    src={previewUrl}
                    alt="Generated internship certificate"
                    width={1456}
                    height={1024}
                    unoptimized
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-2xs">
                      <Award className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-extrabold text-slate-900">Your Certificate Is Issued</p>
                      <p className="text-xs text-slate-500">
                        Generate a live preview to inspect your name, dates, and QR verification seal.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!isVerified || generatingPreview}
                      onClick={handlePreview}
                      className="mt-1 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
                    >
                      {generatingPreview ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
                      <span>{generatingPreview ? 'Rendering Preview...' : 'Preview Certificate'}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Recipient</p>
                  <p className="mt-0.5 font-bold text-slate-900 truncate">{certificate.studentName}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Issued On</p>
                  <p className="mt-0.5 font-bold text-slate-900">{certificate.issueDate}</p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Program</p>
                  <p className="mt-0.5 font-bold text-slate-900 truncate">{certificate.program}</p>
                </div>
              </div>
            </div>

            {/* Right: Minimalist Actions Card */}
            <aside className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 lg:col-span-4 space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Export &amp; Share</p>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900">Credential Actions</h2>
              </div>

              <div className="space-y-2.5">
                <button
                  disabled={!isVerified || downloadingPdf}
                  onClick={handleDownloadPdf}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D61FF] px-4 py-3.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#1650D4] disabled:opacity-50"
                >
                  {downloadingPdf ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
                  <span>{downloadingPdf ? 'Preparing PDF...' : 'Download PDF Certificate'}</span>
                </button>

                <button
                  disabled={!isVerified || downloading}
                  onClick={handleDownload}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
                >
                  {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  <span>{downloading ? 'Preparing PNG...' : 'Download PNG'}</span>
                </button>

                <button
                  disabled={!isVerified || generatingPreview}
                  onClick={handlePreview}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  {generatingPreview ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4 text-emerald-600" />}
                  <span>{generatingPreview ? 'Generating Preview...' : previewUrl ? 'Refresh Preview' : 'Preview Certificate'}</span>
                </button>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Public Verification Link
                  </label>
                  <button
                    type="button"
                    onClick={handleCopyVerifyLink}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D61FF] hover:underline"
                  >
                    {copiedVerifyLink ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        <span className="text-emerald-600">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-700 break-all">
                  {certificate.verificationUrl}
                </div>
                <a
                  href={certificate.verificationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
                >
                  <span>Open verification page</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
