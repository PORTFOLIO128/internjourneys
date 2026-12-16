'use client';

import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  CalendarDays,
  Download,
  FileDown,
  LockKeyhole,
  Search,
  ShieldCheck,
  UnlockKeyhole,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import type { AdminCertificateAccess, AdminCertificateAccessPageItem } from '@/lib/types';
import {
  getAdminCertificateAccessPage,
  setAdminCertificateAccess,
} from '@/lib/supabase/queries';
import { errorMessage } from '@/lib/errorMessage';
import {
  certificatePdfFileName,
  createCertificatePdf,
  generateCertificate,
} from '@/utils/certificateGenerator';
import { certificateVerificationUrl } from '@/utils/certificateVerificationUrl';
import certificateTemplate from '@/assets/finalcert.png';
import { createOfferLetterPdf, offerLetterFileName } from '@/utils/offerLetterGenerator';

type DateSplit = 'all' | 'month' | 'year' | 'date';
type DateBasis = 'joined' | 'payment';
const PAGE_SIZE = 50;

type StudentRecord = AdminCertificateAccessPageItem;

function formatDateTime(value: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
}

function indiaDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function accessErrorMessage(error: unknown) {
  if (error && typeof error === 'object') {
    const details = error as { code?: unknown; message?: unknown };
    const message = typeof details.message === 'string' ? details.message : '';
    if (details.code === 'PGRST202' || message.includes('admin_certificate_access_page')) {
      return 'Certificate access database setup is missing. Apply the latest Supabase migration, then reload this page.';
    }
    if (message) return message;
  }
  return 'Could not load certificate access details.';
}

function reportFileName(scope: string) {
  const safeScope = scope.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'filtered';
  return `InternJourneys_Student_Details_${safeScope}.pdf`;
}

export default function AdminCertificateAccessPage() {
  const [records, setRecords] = useState<StudentRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [overrideNote, setOverrideNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [completionFilter, setCompletionFilter] = useState<'all' | 'complete' | 'incomplete'>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [dateBasis, setDateBasis] = useState<DateBasis>('joined');
  const [dateSplit, setDateSplit] = useState<DateSplit>('date');
  const [dateValue, setDateValue] = useState('');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [summary, setSummary] = useState({
    totalCount: 0,
    paidCount: 0,
    unlockedCount: 0,
    overrideCount: 0,
  });
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setDateValue(indiaDateKey());
  }, []);

  useEffect(() => {
    if (dateSplit !== 'all' && !dateValue) {
      setRecords([]);
      setHasMore(false);
      setSummary({ totalCount: 0, paidCount: 0, unlockedCount: 0, overrideCount: 0 });
      setLoading(false);
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setRecords([]);
      setError('');
      setHasMore(false);
      setSummary({ totalCount: 0, paidCount: 0, unlockedCount: 0, overrideCount: 0 });
      try {
        const result = await getAdminCertificateAccessPage({
          dateBasis,
          dateSplit,
          dateValue,
          completion: completionFilter,
          payment: paymentFilter,
          search: searchQuery.trim(),
          limit: PAGE_SIZE,
          offset: page * PAGE_SIZE,
        });
        if (active) {
          setRecords(result.records);
          setHasMore(result.hasMore);
          setSummary(result.summary);
        }
      } catch (fetchError) {
        if (!active) return;
        console.error('Could not fetch certificate access page:', fetchError);
        setError(accessErrorMessage(fetchError));
      } finally {
        if (active) setLoading(false);
      }
    }, searchQuery ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [completionFilter, dateBasis, dateSplit, dateValue, page, paymentFilter, refreshKey, searchQuery]);

  const toggleOverride = async (student: AdminCertificateAccess) => {
    const enabled = !student.admin_override;
    setSavingId(student.student_id);
    try {
      await setAdminCertificateAccess(student.student_id, enabled, overrideNote);
      setRefreshKey((current) => current + 1);
    } catch (saveError) {
      setError(errorMessage(saveError, 'Could not update certificate access.'));
    } finally {
      setSavingId(null);
    }
  };

  const buildCertificate = async (record: StudentRecord) => {
    const certificate = record.certificate;
    if (!certificate) throw new Error('This student does not have an issued certificate.');
    return generateCertificate(certificateTemplate.src, {
      studentName: certificate.student_name || record.access.student_name,
      domainName: certificate.domain_name || record.access.domain_name,
      issueDate: certificate.issue_date || '',
      certificateId: certificate.certificate_id,
      verificationUrl: certificate.verification_url
        || certificateVerificationUrl(certificate.certificate_id, window.location.origin),
    });
  };

  const downloadCertificatePdf = async (record: StudentRecord) => {
    const actionId = `${record.access.student_id}:certificate-pdf`;
    try {
      setBusyAction(actionId);
      const canvas = await buildCertificate(record);
      const doc = createCertificatePdf(canvas);
      doc.save(certificatePdfFileName(record.certificate?.student_name || record.access.student_name));
    } catch (downloadError) {
      setError(errorMessage(downloadError, 'Could not download the certificate PDF.'));
    } finally {
      setBusyAction(null);
    }
  };

  const buildOfferLetter = async (record: StudentRecord) => createOfferLetterPdf({
    name: record.profile?.name || record.access.student_name,
    domain: record.access.domain_name === 'Not enrolled' ? 'Internship' : record.access.domain_name,
    internId: record.profile?.internId || `CAI-${record.access.student_id.slice(0, 8).toUpperCase()}`,
    joinedOn: record.profile?.joinedOn,
  });

  const downloadOfferLetter = async (record: StudentRecord) => {
    const actionId = `${record.access.student_id}:offer-download`;
    const internId = record.profile?.internId || `CAI-${record.access.student_id.slice(0, 8).toUpperCase()}`;
    try {
      setBusyAction(actionId);
      const doc = await buildOfferLetter(record);
      doc.save(offerLetterFileName(internId));
    } catch (downloadError) {
      setError(errorMessage(downloadError, 'Could not download the offer letter.'));
    } finally {
      setBusyAction(null);
    }
  };

  const downloadStudentReport = (reportRecords: StudentRecord[], title: string, scope: string) => {
    if (!reportRecords.length) {
      setError('There are no student records in this report.');
      return;
    }
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let y = 42;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(title, 36, y);
    y += 20;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(`Generated ${new Date().toLocaleString('en-IN')} · ${reportRecords.length} student record(s)`, 36, y);
    y += 22;

    reportRecords.forEach(({ access, profile, certificate }, index) => {
      const studentId = profile?.internId || `CAI-${access.student_id.slice(0, 8).toUpperCase()}`;
      const detailLines = [
        `${index + 1}. ${access.student_name} (${studentId})`,
        `Email: ${access.email || '—'}  |  Phone: ${profile?.phone || '—'}  |  College: ${profile?.college || '—'}  |  Graduation year: ${profile?.graduationYear || '—'}`,
        `Domain: ${access.domain_name}  |  Joined: ${profile?.joinedOn || '—'}  |  Tasks: ${access.verified_task_count}/${access.required_task_count} verified (${access.tasks_complete ? 'Complete' : 'Incomplete'})`,
        `Payment: ${access.payment_completed ? 'Paid' : access.payment_status}  |  Amount: ${access.payment_amount === null ? '—' : `₹${access.payment_amount}`}  |  Payment date: ${formatDateTime(access.paid_at || access.payment_created_at)}`,
        `Certificate: ${certificate?.certificate_id || access.certificate_status || 'Not issued'}  |  Enrollment: ${access.enrollment_status || '—'}`,
      ];
      const wrapped = detailLines.flatMap((line) => doc.splitTextToSize(line, pageWidth - 72));
      const blockHeight = wrapped.length * 12 + 10;
      if (y + blockHeight > pageHeight - 36) {
        doc.addPage();
        y = 42;
      }
      doc.setFont('helvetica', 'bold');
      doc.text(wrapped[0], 36, y);
      doc.setFont('helvetica', 'normal');
      wrapped.slice(1).forEach((line, lineIndex) => doc.text(line, 36, y + (lineIndex + 1) * 12));
      y += blockHeight;
      doc.setDrawColor(220, 226, 235);
      doc.line(36, y - 4, pageWidth - 36, y - 4);
    });

    doc.save(reportFileName(scope));
  };

  const downloadReport = async (allStudents: boolean) => {
    setReportLoading(true);
    setError('');
    try {
      const filters = allStudents
        ? {
          dateBasis: 'joined' as const,
          dateSplit: 'all' as const,
          dateValue: '',
          completion: 'all' as const,
          payment: 'all' as const,
          search: '',
        }
        : {
          dateBasis,
          dateSplit,
          dateValue,
          completion: completionFilter,
          payment: paymentFilter,
          search: searchQuery.trim(),
        };
      const reportRecords: StudentRecord[] = [];
      let offset = 0;
      let hasMoreRecords = true;
      while (hasMoreRecords) {
        const result = await getAdminCertificateAccessPage({
          ...filters,
          limit: 100,
          offset,
        });
        reportRecords.push(...result.records);
        hasMoreRecords = result.hasMore;
        offset += 100;
      }
      const scope = allStudents
        ? 'all_students'
        : `${dateBasis}_${dateSplit}_${dateValue || 'all'}_${completionFilter}_${paymentFilter}`;
      downloadStudentReport(
        reportRecords,
        allStudents ? 'All student details' : 'Filtered student details',
        scope
      );
    } catch (reportError) {
      console.error('Could not generate student details report:', reportError);
      setError(errorMessage(reportError, 'Could not generate the student report.'));
    } finally {
      setReportLoading(false);
    }
  };

  const splitDateType = dateSplit === 'month' ? 'month' : dateSplit === 'year' ? 'number' : 'date';
  const dateInputValue = dateSplit === 'year' ? dateValue.slice(0, 4) : dateValue;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        icon={ShieldCheck}
        badge="Certificate Controls"
        title="Certificate Access"
        subtitle={`${summary.totalCount} matching students · page ${page + 1}. Review completion/payment, download credentials, and export reports.`}
        action={(
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setPage(0);
                }}
                placeholder="Search students, email, domain..."
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <button
              type="button"
              onClick={() => void downloadReport(true)}
              disabled={loading || reportLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <FileDown className="h-4 w-4" />
              {reportLoading ? 'Preparing PDF…' : 'Download all PDF'}
            </button>
          </div>
        )}
      />

      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</div>}

      {(!error || summary.totalCount > 0) && <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <p className="text-xs font-bold uppercase text-slate-500">Certificate payments complete</p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">{summary.paidCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <p className="text-xs font-bold uppercase text-slate-500">Access currently unlocked</p>
          <p className="mt-2 text-2xl font-extrabold text-indigo-700">{summary.unlockedCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <p className="text-xs font-bold uppercase text-slate-500">Admin overrides active</p>
          <p className="mt-2 text-2xl font-extrabold text-amber-700">{summary.overrideCount}</p>
        </div>
      </div>}

      <section aria-label="Student filters and PDF reports" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <label className="text-xs font-bold text-slate-600">
            Task completion
            <select value={completionFilter} onChange={(event) => {
              setCompletionFilter(event.target.value as typeof completionFilter);
              setPage(0);
            }} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800">
              <option value="all">All students</option>
              <option value="complete">Completed</option>
              <option value="incomplete">Not completed</option>
            </select>
          </label>
          <label className="text-xs font-bold text-slate-600">
            Certificate payment
            <select value={paymentFilter} onChange={(event) => {
              setPaymentFilter(event.target.value as typeof paymentFilter);
              setPage(0);
            }} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800">
              <option value="all">Paid and unpaid</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Not paid</option>
            </select>
          </label>
          <label className="text-xs font-bold text-slate-600">
            Date basis
            <select value={dateBasis} onChange={(event) => {
              setDateBasis(event.target.value as DateBasis);
              setPage(0);
            }} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800">
              <option value="joined">Registration / joined date</option>
              <option value="payment">Payment date</option>
            </select>
          </label>
          <label className="text-xs font-bold text-slate-600">
            Split by
            <select
              value={dateSplit}
              onChange={(event) => {
                const nextSplit = event.target.value as DateSplit;
                setDateSplit(nextSplit);
                setDateValue('');
                setPage(0);
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800"
            >
              <option value="all">Any date</option>
              <option value="month">Month</option>
              <option value="year">Year</option>
              <option value="date">Exact date</option>
            </select>
          </label>
          <label className="text-xs font-bold text-slate-600">
            {dateSplit === 'month' ? 'Choose month' : dateSplit === 'year' ? 'Choose year' : dateSplit === 'date' ? 'Choose date' : 'Date filter'}
            {dateSplit === 'year' ? (
              <input
                type="number"
                min="2000"
                max="2200"
                value={dateInputValue}
                onChange={(event) => {
                  setDateValue(event.target.value.slice(0, 4));
                  setPage(0);
                }}
                placeholder="YYYY"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 disabled:bg-slate-50"
              />
            ) : (
              <input
                type={splitDateType}
                value={dateInputValue}
                onChange={(event) => {
                  setDateValue(event.target.value);
                  setPage(0);
                }}
                disabled={dateSplit === 'all'}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 disabled:bg-slate-50"
              />
            )}
          </label>
        </div>
        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
            <CalendarDays className="h-4 w-4 text-indigo-600" />
            {records.length} students on this page · {summary.totalCount} match the selected filters.
          </p>
          <button
            type="button"
            onClick={() => void downloadReport(false)}
            disabled={loading || reportLoading || summary.totalCount === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {reportLoading ? 'Preparing PDF…' : 'Download filtered PDF'}
          </button>
        </div>
      </section>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <label htmlFor="override-note" className="text-sm font-bold text-slate-700">Override reason</label>
        <input
          id="override-note"
          value={overrideNote}
          onChange={(event) => setOverrideNote(event.target.value)}
          placeholder="Optional audit note"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 sm:max-w-md"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div role="region" aria-label="Certificate access table; scroll horizontally to view all columns" tabIndex={0} className="overflow-x-auto">
          <table className="w-full min-w-[1450px] text-left">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <th className="px-5 py-3">Student / Domain</th>
                <th className="px-5 py-3">Tasks</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Certificate</th>
                <th className="px-5 py-3">Credentials</th>
                <th className="px-5 py-3 text-right">Admin control</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => {
                const { access: student } = record;
                const profile = record.profile;
                const certKey = `${student.student_id}:certificate`;
                const offerKey = `${student.student_id}:offer`;
                const certificateBusy = busyAction?.startsWith(certKey) || false;
                const offerBusy = busyAction?.startsWith(offerKey) || false;
                return (
                  <tr key={student.student_id} className="border-b border-slate-100 last:border-0 align-top">
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-slate-900">{student.student_name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{student.email}</p>
                      <p className="mt-1 text-xs font-semibold text-indigo-700">{student.domain_name}</p>
                      <p className="mt-1 text-[11px] text-slate-500">Phone: {profile?.phone || '—'} · College: {profile?.college || '—'}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className={`text-sm font-bold ${student.tasks_complete ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {student.verified_task_count} / {student.required_task_count} verified
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{student.enrollment_status || 'No enrollment'}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className={`text-sm font-bold ${student.payment_completed ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {student.payment_completed ? 'Paid' : student.payment_status}
                        {student.payment_amount !== null && ` · ₹${student.payment_amount}`}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{formatDateTime(student.paid_at || student.payment_created_at)}</p>
                      {student.payment_provider && <p className="mt-1 text-[11px] capitalize text-slate-500">Provider: {student.payment_provider}</p>}
                      <p className="mt-1 max-w-[220px] break-all text-[11px] text-slate-500">
                        {student.provider_payment_id || student.provider_order_id || 'No transaction recorded'}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {student.access_unlocked ? <BadgeCheck className="h-4 w-4 text-emerald-600" /> : <LockKeyhole className="h-4 w-4 text-amber-600" />}
                        <span className={`text-sm font-bold ${student.access_unlocked ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {student.access_unlocked ? 'Unlocked' : 'Locked'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">Record: {record.certificate?.status || student.certificate_status || 'Not issued'}</p>
                      {record.certificate && <p className="mt-1 text-[11px] text-slate-500">{record.certificate.certificate_id}</p>}
                      {student.admin_override && (
                        <p className="mt-1 text-xs text-indigo-700">
                          Override since {formatDateTime(student.override_granted_at)}
                          {student.override_note && <span className="block text-slate-500">{student.override_note}</span>}
                        </p>
                      )}
                    </td>
                    <td className="min-w-[360px] px-5 py-4">
                      <div className="flex flex-nowrap gap-2">
                        <button
                          type="button"
                          onClick={() => downloadCertificatePdf(record)}
                          disabled={!record.certificate || certificateBusy}
                          aria-label={`Download ${student.student_name}'s certificate PDF`}
                          title="Download certificate PDF"
                          className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-2 text-[10px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                        >
                          <FileDown className="h-3.5 w-3.5 shrink-0" /> Download cert PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadOfferLetter(record)}
                          disabled={offerBusy}
                          aria-label={`Download ${student.student_name}'s offer letter PDF`}
                          title="Download offer letter PDF"
                          className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-2 text-[10px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0" /> Download offer
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleOverride(student)}
                        disabled={savingId === student.student_id || (student.certificate_status === 'REVOKED' && !student.admin_override)}
                        className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-white disabled:opacity-50 ${student.admin_override ? 'bg-slate-700 hover:bg-slate-800' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                      >
                        {student.admin_override ? <LockKeyhole className="h-3.5 w-3.5" /> : <UnlockKeyhole className="h-3.5 w-3.5" />}
                        <span>{savingId === student.student_id ? 'Saving...' : student.admin_override ? 'Remove override' : 'Grant access'}</span>
                      </button>
                      {!student.admin_override && !student.access_unlocked && (
                        <p className="mt-2 max-w-48 text-right text-[11px] text-slate-500">Bypasses payment and task requirements.</p>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!records.length && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm font-medium text-slate-500">
                    {loading
                      ? 'Loading student access...'
                      : error
                        ? 'Student access records are unavailable.'
                        : 'No students match these filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-slate-500">Showing up to {PAGE_SIZE} student records per page.</p>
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
