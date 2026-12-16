import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { computeInternshipProgramDates } from '../components/dashboard/InternshipCongratsModal';

const readWorkspaceFile = (...segments: string[]) =>
  fs.readFileSync(path.join(process.cwd(), ...segments), 'utf8');

test('landing page keeps only the Register offer popup, removes the LinkedIn coupon popup, and includes the MSME animated badge', () => {
  const source = readWorkspaceFile('app', 'LandingPageClient.tsx');
  assert.ok(source.includes('InternJourneys%20Internship%20Offer%20Banner.png'));
  assert.ok(source.includes('Register Now - It&apos;s Free'));
  assert.ok(source.includes('/assets/ownmsme.webp'));
  assert.ok(source.includes('Registered Enterprise'));
  assert.ok(!source.includes('Gemini_Generated_Image_z0nat2z0nat2z0na.png'));
  assert.ok(!source.includes('Follow on LinkedIn'));
});

test('dashboard replaces old Welcome Back popup with one-time OfferLetterPreviewModal and first-signup OnboardingTour', () => {
  const heroSource = readWorkspaceFile('components', 'dashboard', 'WelcomeHero.tsx');
  assert.ok(!heroSource.includes('Gemini_Generated_Image_zajx28zajx28zajx.png'));
  assert.ok(!heroSource.includes('showWelcomeModal'));

  const dashboardSource = readWorkspaceFile('app', 'dashboard', 'page.tsx');
  assert.ok(dashboardSource.includes('OfferLetterPreviewModal'));
  assert.ok(dashboardSource.includes('OnboardingTour'));
  assert.ok(dashboardSource.includes('OFFER_PREVIEW_SHOWN_KEY'));
  assert.ok(dashboardSource.includes('!isZeroTaskCompleted'));
  assert.ok(dashboardSource.includes('SHOW_TOUR_FOR_ALL_USERS_TESTING = false'));

  const navbarSource = readWorkspaceFile('components', 'layout', 'DashboardNavbar.tsx');
  assert.ok(!navbarSource.includes("label: 'New Domain'"));
  assert.ok(navbarSource.includes('nav-my-internships'));

  const offerGenSource = readWorkspaceFile('utils', 'offerLetterGenerator.ts');
  assert.ok(offerGenSource.includes('formatOfferLetterDate'));
  assert.ok(offerGenSource.includes('joinedOn'));

  const offerPreviewSource = readWorkspaceFile('components', 'dashboard', 'OfferLetterPreviewModal.tsx');
  assert.ok(offerPreviewSource.includes('createOfferLetterPdf'));
  assert.ok(offerPreviewSource.includes('Download Offer Letter'));
  assert.ok(/doc\.save\([^\n]+\);\s*setDownloaded\(true\);\s*onClose\(\);/.test(offerPreviewSource));

  const tourSource = readWorkspaceFile('components', 'dashboard', 'OnboardingTour.tsx');
  assert.ok(!tourSource.includes('backdrop-blur'), 'OnboardingTour must not blur the screen');
  for (const stepId of ['menu-bar', 'certificate', 'payments', 'new-domain', 'feedback', 'task-zero']) {
    assert.ok(tourSource.includes(stepId), `OnboardingTour should include step ${stepId}`);
  }
  assert.ok(tourSource.includes('Skip'));
  assert.ok(tourSource.includes('Next'));
});

test('login and register mark welcome mode separately for Offer Letter preview vs signup tour', () => {
  const loginSource = readWorkspaceFile('app', 'login', 'page.tsx');
  const registerSource = readWorkspaceFile('app', 'register', 'page.tsx');
  assert.ok(loginSource.includes('/dashboard?welcome=login'));
  assert.ok(registerSource.includes('/dashboard?welcome=signup'));
});

test('student feedback page, admin feedback page, sidebar link, and migration exist', () => {
  const studentFeedback = readWorkspaceFile('app', 'dashboard', 'feedback', 'page.tsx');
  const adminFeedback = readWorkspaceFile('app', 'admin', 'feedback', 'page.tsx');
  const adminSidebar = readWorkspaceFile('components', 'layout', 'AdminSidebar.tsx');
  const migration = readWorkspaceFile('supabase', 'migrations', '20261216000000_student_feedback.sql');

  assert.ok(studentFeedback.includes('submitStudentFeedback'));
  assert.ok(adminFeedback.includes('getAdminFeedbackPage'));
  assert.ok(adminFeedback.includes('updateAdminFeedbackStatus'));
  assert.ok(adminSidebar.includes('/admin/feedback'));
  assert.ok(migration.includes('create table if not exists public.student_feedback'));
});

test('internship congratulations popup calculates end date as 30 days from joined date and wires after tour', () => {
  const { startDateLabel, endDateLabel } = computeInternshipProgramDates('2026-12-16');
  assert.equal(startDateLabel, '16 Dec 2026');
  assert.equal(endDateLabel, '15 Jan 2027');

  const dashboardSource = readWorkspaceFile('app', 'dashboard', 'page.tsx');
  assert.ok(dashboardSource.includes('InternshipCongratsModal'));
  assert.ok(dashboardSource.includes('setShowCongratsModal(true)'));

  const congratsSource = readWorkspaceFile('components', 'dashboard', 'InternshipCongratsModal.tsx');
  assert.ok(congratsSource.includes('1 Month Internship Program'));
  assert.ok(congratsSource.includes('30 Days'));
});
