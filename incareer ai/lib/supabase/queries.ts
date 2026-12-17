'use client';

import { supabase } from './client';
import { DomainRow, StudentTaskRow, TaskRow, mapStudentTask } from './types';
import { sortTasksBySequence } from '@/lib/taskOrdering';
import type {
  PlatformStats,
  UserProfile,
  InternshipApplication,
  ApplicationStatus,
  AdminPayment,
  AdminPaymentPage,
  StudentCertificateAccess,
  AdminCertificateAccessPage,
  AdminIssuedCertificate,
  FeedbackCategory,
  FeedbackStatus,
  StudentFeedbackItem,
  AdminFeedbackPage,
} from '@/lib/types';

export async function getActiveDomains() {
  const response = await fetch('/api/domains', { cache: 'no-store' });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Could not load internship domains.');
  return (payload || []) as DomainRow[];
}

function unwrapRpcPage<T>(data: unknown, fn: string): { items: T[]; hasMore: boolean; summary: unknown } {
  const value = unwrap<unknown>(data, fn);
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Invalid ${fn} response.`);
  }
  const result = value as Record<string, unknown>;
  if (!Array.isArray(result.items) || typeof result.has_more !== 'boolean') {
    throw new Error(`Invalid ${fn} response.`);
  }
  return {
    items: result.items as T[],
    hasMore: result.has_more,
    summary: result.summary,
  };
}

export async function getDomainBySlug(slug: string) {
  const response = await fetch(`/api/domains/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Could not load this domain.');
  return payload as DomainRow;
}

export async function invalidateDomainCache(slug?: string) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return;

  const response = await fetch('/api/cache/invalidate', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ slug }),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || 'Could not invalidate domain cache.');
  }
}

export async function createInternshipEnrollment(domainId: string) {
  const { data, error } = await supabase.rpc('create_internship_enrollment', {
    requested_domain_id: domainId,
  });

  if (error) throw error;
  return data;
}

export async function advanceStudentToNextDomain(domainId: string) {
  const { data, error } = await supabase.rpc('advance_student_to_next_domain', {
    p_requested_domain_id: domainId,
  });

  if (error) throw error;
  return data as string;
}

export interface StudentInternshipRecord {
  id: string;
  domain_id: string | null;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  start_date: string;
  created_at: string;
  domains: { name: string; slug: string } | { name: string; slug: string }[] | null;
  domain_name: string | null;
  certificate_status: string | null;
}

export async function getStudentInternships() {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) throw new Error('Please sign in to view your internships.');

  const { data, error } = await supabase
    .from('internship_enrollments')
    .select('id, domain_id, status, start_date, created_at, domains(name, slug)')
    .eq('student_id', session.user.id)
    .order('created_at', { ascending: false });

  if (error) throw error;
  const enrollments = (data || []) as Omit<StudentInternshipRecord, 'domain_name' | 'certificate_status'>[];
  if (!enrollments.length) return [];

  const { data: certificates, error: certificatesError } = await supabase
    .from('certificates')
    .select('enrollment_id, status')
    .eq('student_id', session.user.id)
    .in('enrollment_id', enrollments.map((enrollment) => enrollment.id));

  if (certificatesError) throw certificatesError;

  const certificateStatusByEnrollment = new Map<string, string>();
  for (const certificate of certificates || []) {
    if (certificate.enrollment_id) {
      certificateStatusByEnrollment.set(certificate.enrollment_id, certificate.status);
    }
  }

  return enrollments.map((enrollment) => {
    const relatedDomain = Array.isArray(enrollment.domains)
      ? enrollment.domains[0]
      : enrollment.domains;

    return {
      ...enrollment,
      domain_name: relatedDomain?.name || null,
      certificate_status: certificateStatusByEnrollment.get(enrollment.id) || null,
    };
  });
}

export async function getStudentTasks() {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) throw new Error('Please sign in to view your internship tasks.');

  const { data: enrollment, error: enrollmentError } = await supabase
    .from('internship_enrollments')
    .select('id, domains(name, slug)')
    .eq('student_id', session.user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (enrollmentError) throw enrollmentError;
  if (!enrollment) return [];

  const enrollmentDomains = (enrollment as { domains?: { name?: string; slug?: string } | Array<{ name?: string; slug?: string }> | null }).domains;
  const activeDomain = Array.isArray(enrollmentDomains) ? enrollmentDomains[0] : enrollmentDomains;

  const { data, error } = await supabase
    .from('student_tasks')
    .select('*, tasks(*)')
    .eq('enrollment_id', enrollment.id)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return sortTasksBySequence(
    ((data || []) as StudentTaskRow[]).map((row) => ({
      ...mapStudentTask(row),
      domainName: activeDomain?.name || undefined,
      domainSlug: activeDomain?.slug || undefined,
    }))
  );
}

export async function submitStudentTask(studentTaskId: string, submission: { url?: string; text?: string }) {
  const { error } = await supabase.rpc('submit_student_task', {
    target_student_task_id: studentTaskId,
    p_submission_url: submission.url || null,
    p_submission_text: submission.text || null,
  });

  if (error) throw error;
}

export async function completeOfferLetterSharingTask(studentTaskId: string) {
  const { error } = await supabase.rpc('complete_offer_letter_sharing_task', {
    target_student_task_id: studentTaskId,
  });

  if (error) throw error;
}

export async function getAdminDomains() {
  const { data, error } = await supabase
    .from('domains')
    .select('*, domain_skills(*), tasks(id)')
    .order('display_order', { ascending: true });

  if (error) throw error;
  return (data || []) as DomainRow[];
}

export async function upsertAdminDomain(domain: Partial<DomainRow> & { skills?: string[] }) {
  const previousSlug = domain.slug;
  const payload = {
    slug: domain.slug,
    name: domain.name,
    short_description: domain.short_description,
    description: domain.description,
    level: domain.level,
    duration_weeks: domain.duration_weeks,
    duration_label: domain.duration_label,
    icon: domain.icon,
    color: domain.color,
    is_active: domain.is_active,
    display_order: domain.display_order,
  };

  const { data, error } = domain.id
    ? await supabase.from('domains').update(payload).eq('id', domain.id).select().single()
    : await supabase.from('domains').insert(payload).select().single();

  if (error) throw error;

  if (domain.skills) {
    const { error: deleteSkillsError } = await supabase
      .from('domain_skills')
      .delete()
      .eq('domain_id', data.id);
    if (deleteSkillsError) throw deleteSkillsError;

    const { error: skillError } = await supabase.from('domain_skills').insert(
      domain.skills.map((skill, index) => ({
        domain_id: data.id,
        skill_name: skill,
        display_order: index,
      }))
    );
    if (skillError) throw skillError;
  }

  await invalidateDomainCache(previousSlug || data.slug);

  return data as DomainRow;
}

export async function getTasksForDomain(domainId: string) {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('domain_id', domainId)
    .order('display_order', { ascending: true });

  if (error) throw error;
  return (data || []) as TaskRow[];
}

export async function upsertAdminTask(task: Partial<TaskRow>) {
  let domainSlug: string | undefined;
  if (task.domain_id) {
    const { data: domain } = await supabase.from('domains').select('slug').eq('id', task.domain_id).single();
    domainSlug = domain?.slug;
  }

  const { data, error } = task.id
    ? await supabase.from('tasks').update(task).eq('id', task.id).select().single()
    : await supabase.from('tasks').insert(task).select().single();

  if (error) throw error;
  await invalidateDomainCache(domainSlug);
  return data as TaskRow;
}

function unwrap<T>(data: unknown, fn: string): T {
  if (data && typeof data === 'object' && !Array.isArray(data) && fn in data) {
    return (data as Record<string, unknown>)[fn] as T;
  }
  return data as T;
}

interface AdminStudentOverviewRow {
  id: string;
  full_name: string | null;
  initials: string | null;
  created_at: string | null;
  domain: string | null;
  start_date: string | null;
  enrollment_status: string | null;
  email: string | null;
  phone: string | null;
  college: string | null;
  graduation_year: string | null;
}

interface AdminStudentOverviewPageRow extends AdminStudentOverviewRow {
  domain_count: number;
  completed_domain_count: number;
  domain_names: string[] | null;
}

interface AdminSubmissionOverviewRow {
  id: string;
  student_name: string | null;
  email: string | null;
  task_title: string | null;
  domain_name: string | null;
  submitted_at: string | null;
  status: string;
}

interface AdminPaymentOverviewRow {
  id: string;
  student_id: string;
  student_name: string | null;
  purpose: string | null;
  amount: number | string | null;
  currency: string | null;
  status: string | null;
  created_at: string | null;
  provider_payment_id: string | null;
  provider_order_id: string | null;
}

function initialsOf(name: string | null): string {
  return (name || '').split(' ').map(w => w[0]).filter(Boolean).join('').slice(0, 2).toUpperCase() || 'ST';
}

function studentStatusFromEnrollment(status: string | null): UserProfile['status'] {
  if (status === 'COMPLETED') return 'Completed';
  if (status === 'ACTIVE') return 'Active';
  return 'Inactive';
}

function toApplicationStatus(status: string): ApplicationStatus {
  if (status === 'VERIFIED') return 'Approved';
  if (status === 'REJECTED') return 'Rejected';
  if (status === 'SUBMITTED') return 'In Review';
  return 'Pending';
}

export async function getAdminPlatformStats(): Promise<PlatformStats> {
  const { data, error } = await supabase.rpc('admin_dashboard_stats');
  if (error) throw error;
  return unwrap<PlatformStats>(data, 'admin_dashboard_stats');
}

export async function getAdminMonthlyRevenue(): Promise<number> {
  const { data, error } = await supabase.rpc('admin_monthly_revenue');
  if (error) throw error;
  const revenue = Number(unwrap<number | string>(data, 'admin_monthly_revenue'));
  if (!Number.isFinite(revenue)) throw new Error('Monthly revenue data is invalid.');
  return revenue;
}

export async function getAdminStudents(filters: {
  date: string | null;
  search: string;
  limit: number;
  offset: number;
}): Promise<{ students: UserProfile[]; hasMore: boolean }> {
  const { data, error } = await supabase.rpc('admin_student_overview_page', {
    p_filter_date: filters.date,
    p_search: filters.search || null,
    p_limit: filters.limit,
    p_offset: filters.offset,
  });
  if (error) throw error;

  const page = unwrapRpcPage<AdminStudentOverviewPageRow>(data, 'admin_student_overview_page');
  return {
    hasMore: page.hasMore,
    students: page.items.map((row) => ({
      id: row.id,
      name: row.full_name || 'Student',
      initials: row.initials || initialsOf(row.full_name),
      internId: `CAI-${row.id.slice(0, 8).toUpperCase()}`,
      domain: row.domain || 'Not Enrolled',
      joinedOn: row.start_date || row.created_at || '—',
      status: studentStatusFromEnrollment(row.enrollment_status),
      totalInternships: row.domain_count || 0,
      completedInternships: row.completed_domain_count || 0,
      internshipDomains: row.domain_names || [],
      email: row.email || '',
      phone: row.phone || '',
      college: row.college || '',
      graduationYear: row.graduation_year || '',
    })),
  };
}

export async function setStudentEnrollmentStatus(userId: string, active: boolean) {
  const status = active ? 'ACTIVE' : 'CANCELLED';
  const { error } = await supabase
    .from('internship_enrollments')
    .update({ status })
    .eq('student_id', userId)
    .order('created_at', { ascending: false })
    .limit(1);
  if (error) throw error;
}

export async function getAdminSubmissions(): Promise<InternshipApplication[]> {
  const { data, error } = await supabase.rpc('admin_submission_overview');
  if (error) throw error;
  const rows = unwrap<AdminSubmissionOverviewRow[] | null>(data, 'admin_submission_overview') || [];
  return rows.map((r) => ({
    id: r.id,
    studentName: r.student_name || 'Student',
    studentInitials: initialsOf(r.student_name),
    email: r.email || '',
    domain: r.task_title || r.domain_name || 'Task',
    appliedOn: r.submitted_at || '—',
    status: toApplicationStatus(r.status),
  }));
}

export async function reviewSubmission(studentTaskId: string, approved: boolean, reason?: string) {
  const { error } = await supabase.rpc('verify_student_task', {
    target_student_task_id: studentTaskId,
    approved,
    reason: reason || null,
  });
  if (error) throw error;
}

export async function getAdminPayments(
  filters: {
    date: string | null;
    status: AdminPayment['status'] | null;
    search: string;
    limit: number;
    offset: number;
  }
): Promise<AdminPaymentPage> {
  const { data, error } = await supabase.rpc('admin_payment_overview_page', {
    p_filter_date: filters.date,
    p_status: filters.status,
    p_search: filters.search || null,
    p_limit: filters.limit,
    p_offset: filters.offset,
  });
  if (error) throw error;
  const page = unwrapRpcPage<AdminPaymentOverviewRow>(data, 'admin_payment_overview_page');
  const rawSummary = page.summary;
  if (!rawSummary || typeof rawSummary !== 'object' || Array.isArray(rawSummary)) {
    throw new Error('Payment summary data is invalid.');
  }
  const summaryData = rawSummary as Record<string, unknown>;
  const summary = {
    totalCount: Number(summaryData.total_count),
    completedCount: Number(summaryData.completed_count),
    pendingCount: Number(summaryData.pending_count),
    completedAmount: Number(summaryData.completed_amount),
    pendingAmount: Number(summaryData.pending_amount),
  };
  if (Object.values(summary).some((value) => !Number.isFinite(value))) {
    throw new Error('Payment summary data is invalid.');
  }

  return {
    hasMore: page.hasMore,
    summary,
    payments: page.items.map((row) => ({
      id: row.id,
      studentName: row.student_name || 'Student',
      internId: `CAI-${row.student_id.slice(0, 8).toUpperCase()}`,
      purpose: row.purpose || '',
      amount: Number(row.amount) || 0,
      currency: row.currency || 'INR',
      status: row.status === 'Completed' || row.status === 'Failed' || row.status === 'Refunded'
        ? row.status
        : 'Pending',
      date: row.created_at ? new Date(row.created_at).toLocaleDateString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }) : '—',
      createdAt: row.created_at || '',
      transactionId: row.provider_payment_id || row.provider_order_id || undefined,
    })),
  };
}

export async function updatePaymentStatus(paymentId: string, status: string) {
  const { error } = await supabase
    .from('payments')
    .update({ status, ...(status === 'Completed' ? { paid_at: new Date().toISOString() } : {}) })
    .eq('id', paymentId);
  if (error) throw error;
}

export async function verifyCertificateByCode(code: string): Promise<{ valid: boolean; status?: string; certificate_id?: string; issue_date?: string; start_date?: string; end_date?: string; student_name?: string; domain?: string }> {
  const { data, error } = await supabase.rpc('verify_certificate_by_code', { p_code: code });
  if (error) throw error;
  return unwrap(data, 'verify_certificate_by_code');
}

export async function issueCertificateForCurrentStudent(): Promise<StudentCertificateAccess> {
  const verificationBaseUrl = typeof window === 'undefined'
    ? `${process.env.NEXT_PUBLIC_SITE_URL || ''}/verify`
    : `${window.location.origin}/verify`;
  const { data, error } = await supabase.rpc('get_student_certificate_access', {
    p_verification_base_url: verificationBaseUrl,
  });
  if (error) throw error;
  return unwrap<StudentCertificateAccess>(data, 'get_student_certificate_access');
}

export async function getIssuedCertificateForEnrollment(
  enrollmentId: string,
): Promise<NonNullable<StudentCertificateAccess['certificate']> | null> {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) throw new Error('Please sign in to view your certificate.');

  const { data, error } = await supabase
    .from('certificates')
    .select('id, certificate_id, issue_date, status, end_date, student_name, domain_name, verification_url, file_path')
    .eq('student_id', session.user.id)
    .eq('enrollment_id', enrollmentId)
    .eq('status', 'ISSUED')
    .maybeSingle();

  if (error) throw error;
  return data as NonNullable<StudentCertificateAccess['certificate']> | null;
}

export async function getAdminCertificateAccessPage(filters: {
  dateBasis: 'joined' | 'payment';
  dateSplit: 'all' | 'month' | 'year' | 'date';
  dateValue: string;
  completion: 'all' | 'complete' | 'incomplete';
  payment: 'all' | 'paid' | 'unpaid';
  search: string;
  limit: number;
  offset: number;
}): Promise<AdminCertificateAccessPage> {
  const { data, error } = await supabase.rpc('admin_certificate_access_page', {
    p_date_basis: filters.dateBasis,
    p_date_split: filters.dateSplit,
    p_date_value: filters.dateValue || null,
    p_completion_filter: filters.completion,
    p_payment_filter: filters.payment,
    p_search: filters.search || null,
    p_limit: filters.limit,
    p_offset: filters.offset,
  });
  if (error) throw error;
  const page = unwrapRpcPage<AdminCertificateAccessPage['records'][number]>(
    data,
    'admin_certificate_access_page'
  );
  const rawSummary = page.summary;
  if (!rawSummary || typeof rawSummary !== 'object' || Array.isArray(rawSummary)) {
    throw new Error('Certificate access summary data is invalid.');
  }
  const summaryData = rawSummary as Record<string, unknown>;
  const summary = {
    totalCount: Number(summaryData.total_count),
    paidCount: Number(summaryData.paid_count),
    unlockedCount: Number(summaryData.unlocked_count),
    overrideCount: Number(summaryData.override_count),
  };
  if (Object.values(summary).some((value) => !Number.isFinite(value))) {
    throw new Error('Certificate access summary data is invalid.');
  }

  return { records: page.items, hasMore: page.hasMore, summary };
}

export async function setAdminCertificateAccess(studentId: string, enabled: boolean, note = '') {
  const { error } = await supabase.rpc('set_certificate_access_override', {
    p_student_id: studentId,
    p_enabled: enabled,
    p_note: note,
    p_verification_base_url: `${window.location.origin}/verify`,
  });
  if (error) throw error;
}

export async function getIssuedCertificatesAdmin(): Promise<AdminIssuedCertificate[]> {
  const { data, error } = await supabase
    .from('certificates')
    .select('id, certificate_id, issue_date, status, student_id, domain_id, enrollment_id, student_name, domain_name, verification_url')
    .order('created_at', { ascending: false })
    .limit(1);
  if (error) throw error;
  const certificates = data || [];
  const studentIds = certificates.map((certificate) => certificate.student_id).filter(Boolean);
  const domainIds = certificates.map((certificate) => certificate.domain_id).filter(Boolean);
  const [profilesResponse, domainsResponse] = await Promise.all([
    studentIds.length
      ? supabase.from('profiles').select('id, full_name').in('id', studentIds)
      : Promise.resolve({ data: [], error: null }),
    domainIds.length
      ? supabase.from('domains').select('id, name').in('id', domainIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (profilesResponse.error) throw profilesResponse.error;
  if (domainsResponse.error) throw domainsResponse.error;
  return certificates.map((certificate) => ({
    ...certificate,
    student_name: certificate.student_name || profilesResponse.data?.find((profile) => profile.id === certificate.student_id)?.full_name || '',
    domain_name: certificate.domain_name || domainsResponse.data?.find((domain) => domain.id === certificate.domain_id)?.name || '',
  }));
}

export async function submitStudentFeedback(input: {
  rating: number;
  category: FeedbackCategory;
  subject: string;
  message: string;
  domainName?: string;
  internId?: string;
}): Promise<StudentFeedbackItem> {
  const { data, error } = await supabase.rpc('submit_student_feedback', {
    p_rating: input.rating,
    p_category: input.category,
    p_subject: input.subject,
    p_message: input.message,
    p_domain_name: input.domainName || null,
    p_intern_id: input.internId || null,
  });
  if (error) throw error;
  return unwrap<StudentFeedbackItem>(data, 'submit_student_feedback');
}

export async function getMyStudentFeedback(): Promise<StudentFeedbackItem[]> {
  const { data, error } = await supabase
    .from('student_feedback')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data || []) as StudentFeedbackItem[];
}

export async function getAdminFeedbackPage(filters: {
  status: 'ALL' | FeedbackStatus;
  search: string;
  limit: number;
  offset: number;
}): Promise<AdminFeedbackPage> {
  const { data, error } = await supabase.rpc('admin_feedback_page', {
    p_status: filters.status,
    p_search: filters.search || null,
    p_limit: filters.limit,
    p_offset: filters.offset,
  });
  if (error) throw error;
  const page = unwrapRpcPage<StudentFeedbackItem>(data, 'admin_feedback_page');
  const rawSummary = (page.summary && typeof page.summary === 'object' && !Array.isArray(page.summary)
    ? page.summary
    : {}) as Record<string, unknown>;

  return {
    items: page.items,
    hasMore: page.hasMore,
    summary: {
      totalCount: Number(rawSummary.total_count) || 0,
      newCount: Number(rawSummary.new_count) || 0,
      reviewedCount: Number(rawSummary.reviewed_count) || 0,
      resolvedCount: Number(rawSummary.resolved_count) || 0,
      avgRating: Number(rawSummary.avg_rating) || 0,
    },
  };
}

export async function updateAdminFeedbackStatus(
  feedbackId: string,
  status: FeedbackStatus,
  adminNote?: string
): Promise<StudentFeedbackItem> {
  const { data, error } = await supabase.rpc('admin_update_feedback_status', {
    p_feedback_id: feedbackId,
    p_status: status,
    p_admin_note: adminNote || null,
  });
  if (error) throw error;
  return unwrap<StudentFeedbackItem>(data, 'admin_update_feedback_status');
}
