'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DashboardNavbar } from '@/components/layout/DashboardNavbar';
import { WelcomeHero } from '@/components/dashboard/WelcomeHero';
import { QuestLog } from '@/components/dashboard/QuestLog';
import { OfferLetterPreviewModal } from '@/components/dashboard/OfferLetterPreviewModal';
import { OnboardingTour } from '@/components/dashboard/OnboardingTour';
import { InternshipCongratsModal } from '@/components/dashboard/InternshipCongratsModal';
import { CompanyLogosMarquee } from '@/components/common/CompanyLogosMarquee';
import { Task, UserProfile } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { completeOfferLetterSharingTask, getStudentTasks, submitStudentTask } from '@/lib/supabase/queries';
import { errorMessage } from '@/lib/errorMessage';

const OFFER_PREVIEW_PENDING_KEY = 'internjourneys_offer_preview_pending';
const OFFER_PREVIEW_SHOWN_KEY = 'internjourneys_offer_preview_shown';
const TOUR_DISMISSED_SESSION_KEY = 'internjourneys_tour_dismissed_session';

// Only show the guided arrow tour and congratulations modal to newly signed-up users on first visit.
const SHOW_TOUR_FOR_ALL_USERS_TESTING = false;

function onboardingStorageKey(internId: string) {
  return `internjourneys_onboarding_done_${internId}`;
}

export default function DashboardPage() {
  const { user: authUser } = useAuth();
  const [user, setUser] = useState<UserProfile | null>(authUser);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [showOfferPreview, setShowOfferPreview] = useState(false);
  const [shouldLaunchTourAfterPreview, setShouldLaunchTourAfterPreview] = useState(false);
  const [showOnboardingTour, setShowOnboardingTour] = useState(false);
  const [showCongratsModal, setShowCongratsModal] = useState(false);
  const [pendingOpenZeroAfterCongrats, setPendingOpenZeroAfterCongrats] = useState(false);
  const [forcedOpenTaskId, setForcedOpenTaskId] = useState<string | null>(null);
  const [welcomeChecked, setWelcomeChecked] = useState(false);

  useEffect(() => {
    setUser(authUser);
  }, [authUser]);

  const fetchDashboardData = useCallback(async () => {
    try {
      const liveTasks = await getStudentTasks();
      setTasks(liveTasks);
      setLoadError('');
    } catch (err: unknown) {
      console.warn('Dashboard Supabase fetch error:', err);
      setLoadError(errorMessage(err, 'Could not load your dashboard tasks.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboardData();
  }, [fetchDashboardData]);

  const zeroTask = tasks.find(
    (task) => task.taskSlug === 'download-and-share-offer-letter' || Number(task.taskNumber) === 0
  );
  const isZeroTaskCompleted = zeroTask?.status === 'Completed';

  useEffect(() => {
    if (loading || !user || welcomeChecked || typeof window === 'undefined') return;
    setWelcomeChecked(true);

    const urlParams = new URLSearchParams(window.location.search);
    const welcomeParam = urlParams.get('welcome');
    const pendingMode = window.sessionStorage.getItem(OFFER_PREVIEW_PENDING_KEY);
    const alreadyShownThisLogin = window.sessionStorage.getItem(OFFER_PREVIEW_SHOWN_KEY) === '1';

    const isSignup = welcomeParam === 'signup' || pendingMode === 'signup';
    if (welcomeParam) {
      urlParams.delete('welcome');
      const nextQuery = urlParams.toString();
      window.history.replaceState({}, '', nextQuery ? `/dashboard?${nextQuery}` : '/dashboard');
    }

    const dismissedThisSession = window.sessionStorage.getItem(TOUR_DISMISSED_SESSION_KEY) === '1';
    const onboardingDone = window.localStorage.getItem(onboardingStorageKey(user.internId)) === '1';
    const shouldShowTour = SHOW_TOUR_FOR_ALL_USERS_TESTING
      ? !dismissedThisSession
      : isSignup && !onboardingDone;

    // Only show Offer Letter Preview once after login/signup, and NEVER if Task 0 is already completed.
    const shouldShowOffer = Boolean((welcomeParam || pendingMode) && !alreadyShownThisLogin && !isZeroTaskCompleted);

    if (welcomeParam || pendingMode) {
      window.sessionStorage.setItem(OFFER_PREVIEW_SHOWN_KEY, '1');
      window.sessionStorage.removeItem(OFFER_PREVIEW_PENDING_KEY);
    }

    if (shouldShowOffer) {
      setShouldLaunchTourAfterPreview(shouldShowTour);
      setShowOfferPreview(true);
    } else if (shouldShowTour) {
      setShowOnboardingTour(true);
    }
  }, [loading, user, welcomeChecked, isZeroTaskCompleted]);

  useEffect(() => {
    const hasPendingVerification = tasks.some((task) =>
      task.internshipStatus === 'VERIFICATION_PENDING' || task.internshipStatus === 'SUBMITTED'
    );
    if (!hasPendingVerification) return;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') void fetchDashboardData();
    }, 15000);
    return () => window.clearInterval(intervalId);
  }, [tasks, fetchDashboardData]);

  const handleTaskSubmit = async (taskId: string, submissionUrl: string) => {
    try {
      await submitStudentTask(taskId, { url: submissionUrl });
      await fetchDashboardData();
    } catch (err: unknown) {
      console.error('Task submission error:', err);
      setLoadError(errorMessage(err, 'Could not submit this task.'));
      throw err;
    }
  };

  const handleTaskComplete = async (taskId: string) => {
    try {
      await completeOfferLetterSharingTask(taskId);
      await fetchDashboardData();
    } catch (err: unknown) {
      console.error('Task completion error:', err);
      setLoadError(errorMessage(err, 'Could not mark this task as completed.'));
      throw err;
    }
  };

  const markOnboardingDone = () => {
    if (typeof window !== 'undefined' && user) {
      window.sessionStorage.setItem(TOUR_DISMISSED_SESSION_KEY, '1');
      window.localStorage.setItem(onboardingStorageKey(user.internId), '1');
    }
  };

  const handleOfferPreviewClose = () => {
    setShowOfferPreview(false);
    if (shouldLaunchTourAfterPreview && user) {
      const dismissedThisSession =
        typeof window !== 'undefined' &&
        window.sessionStorage.getItem(TOUR_DISMISSED_SESSION_KEY) === '1';
      if (!dismissedThisSession) {
        setShowOnboardingTour(true);
      }
    }
  };

  const handleTourSkip = () => {
    markOnboardingDone();
    setShowOnboardingTour(false);
    setPendingOpenZeroAfterCongrats(false);
    setShowCongratsModal(true);
  };

  const handleTourFinishAndOpenZeroTask = () => {
    markOnboardingDone();
    setShowOnboardingTour(false);
    setPendingOpenZeroAfterCongrats(Boolean(zeroTask && zeroTask.status !== 'Completed'));
    setShowCongratsModal(true);
  };

  const handleCongratsClose = () => {
    setShowCongratsModal(false);
    if (pendingOpenZeroAfterCongrats && zeroTask && zeroTask.status !== 'Completed') {
      setForcedOpenTaskId(zeroTask.id);
    }
    setPendingOpenZeroAfterCongrats(false);
  };

  const progressPercent = tasks.length
    ? Math.round((tasks.filter((task) => task.status === 'Completed').length / tasks.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col antialiased">
      {/* Signed-in Top Dashboard Navbar */}
      <DashboardNavbar />

      {/* Main Student Workspace Container */}
      <main id="main-content" className="mx-auto w-full max-w-[1600px] flex-1 px-[5.25%] py-8 space-y-10">

        {/* 1. Student Welcome Hero Card (Offer Letter & Intern ID) */}
        {user && <WelcomeHero user={user} progressPercent={progressPercent} />}

        {/* 2. Quest Log Header & Task Cards Grid */}
        {loading ? (
          <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3 shadow-xs">
            <Loader2 className="w-8 h-8 text-[#1d61ff] animate-spin mx-auto" />
            <p className="text-xs font-semibold text-slate-600">Loading your internship tasks...</p>
          </div>
        ) : loadError && tasks.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3 shadow-xs">
            <p className="text-xs font-semibold text-slate-600">{loadError}</p>
            <button
              onClick={fetchDashboardData}
              className="px-5 py-2.5 rounded-full bg-[#1d61ff] hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : (
          <QuestLog
            tasks={tasks}
            domainName={user?.domain}
            onTaskSubmit={handleTaskSubmit}
            onTaskComplete={handleTaskComplete}
            openTaskId={forcedOpenTaskId}
            onOpenTaskHandled={() => setForcedOpenTaskId(null)}
          />
        )}

        {/* 3. Partner Logos Section */}
        <div className="pt-6">
          <CompanyLogosMarquee />
        </div>
      </main>

      {/* Offer Letter Preview Modal (shown once after login/signup if Task 0 is not completed) */}
      {user && (
        <OfferLetterPreviewModal
          user={user}
          isOpen={showOfferPreview}
          isFirstSignup={shouldLaunchTourAfterPreview}
          onClose={handleOfferPreviewClose}
        />
      )}

      {/* Guided Arrow Instruction Tour */}
      <OnboardingTour
        isOpen={showOnboardingTour}
        hasZeroTask={Boolean(zeroTask)}
        isZeroTaskCompleted={isZeroTaskCompleted}
        onSkip={handleTourSkip}
        onFinishAndOpenZeroTask={handleTourFinishAndOpenZeroTask}
      />

      {/* Animated 1-Month Internship Congratulations Popup */}
      {user && (
        <InternshipCongratsModal
          user={user}
          isOpen={showCongratsModal}
          hasPendingZeroTask={pendingOpenZeroAfterCongrats}
          onClose={handleCongratsClose}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-6 mt-12 text-xs text-slate-500">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center justify-between gap-4 px-[5.25%] sm:flex-row">
          <div className="flex items-center gap-2 font-bold text-slate-700">
            <span>© 2026 InternJourneys. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 font-semibold">
            <a href="/help" className="hover:text-[#1d61ff]">Help Center</a>
            <a href="/dashboard/feedback" className="hover:text-[#1d61ff]">Feedback</a>
            <a href="/privacy-policy" className="hover:text-[#1d61ff]">Privacy Policy</a>
            <a href="/terms-and-conditions" className="hover:text-[#1d61ff]">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
