'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowRight, ArrowUp, Sparkles, X } from 'lucide-react';

export interface OnboardingTourProps {
  isOpen: boolean;
  hasZeroTask: boolean;
  isZeroTaskCompleted: boolean;
  onSkip: () => void;
  onFinishAndOpenZeroTask: () => void;
}

type TourStepId =
  | 'menu-bar'
  | 'certificate'
  | 'payments'
  | 'new-domain'
  | 'feedback'
  | 'task-zero';

interface StepMeta {
  id: TourStepId;
  title: string;
  description: string;
  requiresMobileMenuOpen: boolean;
  requiresDesktopProfileOpen?: boolean;
  desktopSelector: string;
  mobileSelector: string;
}

const TOUR_STEPS: StepMeta[] = [
  {
    id: 'menu-bar',
    title: 'Open Your Menu Bar',
    description:
      'Use this Menu Bar anytime to switch between your Dashboard, Certificate, Payments, Profile (My Internships), and Feedback pages.',
    requiresMobileMenuOpen: false,
    desktopSelector: '[data-tour="desktop-nav"]',
    mobileSelector: '[data-tour="menu-toggle"]',
  },
  {
    id: 'certificate',
    title: 'Certificate Page',
    description:
      'Visit Certificate to check your task progress, eligibility status, and download your verified certificate.',
    requiresMobileMenuOpen: true,
    desktopSelector: '[data-tour="nav-certificate"]',
    mobileSelector: '[data-tour="mobile-nav-certificate"]',
  },
  {
    id: 'payments',
    title: 'Payments Page',
    description:
      'Go to Payments to view your certificate fee, apply a coupon code, and complete your payment securely.',
    requiresMobileMenuOpen: true,
    desktopSelector: '[data-tour="nav-payments"]',
    mobileSelector: '[data-tour="mobile-nav-payments"]',
  },
  {
    id: 'new-domain',
    title: 'Start New Domain (My Internships)',
    description:
      'Open Profile -> My Internships after completing your current track to enroll in a new internship domain anytime.',
    requiresMobileMenuOpen: true,
    requiresDesktopProfileOpen: true,
    desktopSelector: '[data-tour="nav-my-internships"]',
    mobileSelector: '[data-tour="mobile-nav-my-internships"]',
  },
  {
    id: 'feedback',
    title: 'Feedback Page',
    description:
      'Share your ratings, ideas, or report any issue on the Feedback page — our team reviews every submission in the Admin Panel.',
    requiresMobileMenuOpen: true,
    desktopSelector: '[data-tour="nav-feedback"]',
    mobileSelector: '[data-tour="mobile-nav-feedback"]',
  },
  {
    id: 'task-zero',
    title: 'Complete Task 0 First!',
    description:
      'Download your Offer Letter, share it on LinkedIn, and click "Mark as completed" to finish Task 0. Click Next and we will open Task 0 to help you complete it now!',
    requiresMobileMenuOpen: false,
    desktopSelector: '[data-tour="task-zero-card"]',
    mobileSelector: '[data-tour="task-zero-card"]',
  },
];

function isVisibleElement(el: Element | null): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function setMobileMenuOpen(open: boolean) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('internjourneys:tour-menu', { detail: { open } }));
}

function setDesktopProfileOpen(open: boolean) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('internjourneys:tour-profile', { detail: { open } }));
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  isOpen,
  hasZeroTask,
  isZeroTaskCompleted,
  onSkip,
  onFinishAndOpenZeroTask,
}) => {
  const steps = hasZeroTask ? TOUR_STEPS : TOUR_STEPS.filter((s) => s.id !== 'task-zero');
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });

  const currentStep = steps[stepIndex] || steps[0];

  const resolveTargetElement = useCallback((step: StepMeta): HTMLElement | null => {
    if (typeof document === 'undefined') return null;
    const isMobileToggleVisible = isVisibleElement(document.querySelector('[data-tour="menu-toggle"]'));
    const primarySelector = isMobileToggleVisible ? step.mobileSelector : step.desktopSelector;
    const fallbackSelector = isMobileToggleVisible ? step.desktopSelector : step.mobileSelector;

    const primary = document.querySelector(primarySelector);
    if (isVisibleElement(primary)) return primary;

    const fallback = document.querySelector(fallbackSelector);
    if (isVisibleElement(fallback)) return fallback;

    return null;
  }, []);

  const updateMeasurement = useCallback(() => {
    if (!isOpen || !currentStep || typeof window === 'undefined') return;
    setViewport({ width: window.innerWidth, height: window.innerHeight });

    const el = resolveTargetElement(currentStep);
    if (!el) {
      setTargetRect(null);
      return;
    }

    const rect = el.getBoundingClientRect();
    setTargetRect(rect);
  }, [isOpen, currentStep, resolveTargetElement]);

  useEffect(() => {
    if (!isOpen || !currentStep) return;

    const isMobileLayout = isVisibleElement(document.querySelector('[data-tour="menu-toggle"]'));
    if (isMobileLayout) {
      setDesktopProfileOpen(false);
      setMobileMenuOpen(currentStep.requiresMobileMenuOpen);
    } else {
      setMobileMenuOpen(false);
      setDesktopProfileOpen(Boolean(currentStep.requiresDesktopProfileOpen));
    }

    const scrollTimer = window.setTimeout(() => {
      const el = resolveTargetElement(currentStep);
      if (el && currentStep.id === 'task-zero') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      window.setTimeout(updateMeasurement, currentStep.id === 'task-zero' ? 280 : 60);
    }, currentStep.requiresMobileMenuOpen || currentStep.requiresDesktopProfileOpen ? 280 : 40);

    window.addEventListener('resize', updateMeasurement);
    window.addEventListener('scroll', updateMeasurement, true);

    return () => {
      window.clearTimeout(scrollTimer);
      window.removeEventListener('resize', updateMeasurement);
      window.removeEventListener('scroll', updateMeasurement, true);
    };
  }, [isOpen, currentStep, resolveTargetElement, updateMeasurement]);

  const handleSkip = useCallback(() => {
    setMobileMenuOpen(false);
    setDesktopProfileOpen(false);
    setStepIndex(0);
    onSkip();
  }, [onSkip]);

  const handleNext = useCallback(() => {
    if (stepIndex < steps.length - 1) {
      setStepIndex((prev) => prev + 1);
      return;
    }
    setMobileMenuOpen(false);
    setDesktopProfileOpen(false);
    setStepIndex(0);
    onFinishAndOpenZeroTask();
  }, [stepIndex, steps.length, onFinishAndOpenZeroTask]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleSkip();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleSkip]);

  if (!isOpen || !currentStep || typeof document === 'undefined') return null;

  const isLastStep = stepIndex === steps.length - 1;
  const horizontalPad = 16;
  const cardWidth = Math.min(340, Math.max(260, viewport.width - horizontalPad * 2));
  const estimatedCardHeight = 230;

  let cardTop = Math.max(16, (viewport.height - estimatedCardHeight) / 2);
  let cardLeft = Math.max(horizontalPad, (viewport.width - cardWidth) / 2);
  let arrowDirection: 'up' | 'down' | 'right' = 'up';

  if (targetRect) {
    const spaceBelow = viewport.height - targetRect.bottom;
    const spaceAbove = targetRect.top;
    const spaceLeft = targetRect.left;

    if (currentStep.requiresMobileMenuOpen && spaceLeft >= cardWidth + 32) {
      cardLeft = Math.max(horizontalPad, targetRect.left - cardWidth - 20);
      cardTop = Math.min(
        Math.max(16, targetRect.top + targetRect.height / 2 - estimatedCardHeight / 2),
        viewport.height - estimatedCardHeight - 16
      );
      arrowDirection = 'right';
    } else if (spaceBelow >= estimatedCardHeight + 24) {
      cardTop = targetRect.bottom + 16;
      cardLeft = Math.min(
        Math.max(horizontalPad, targetRect.left + targetRect.width / 2 - cardWidth / 2),
        viewport.width - cardWidth - horizontalPad
      );
      arrowDirection = 'up';
    } else if (spaceAbove >= estimatedCardHeight + 24) {
      cardTop = Math.max(16, targetRect.top - estimatedCardHeight - 16);
      cardLeft = Math.min(
        Math.max(horizontalPad, targetRect.left + targetRect.width / 2 - cardWidth / 2),
        viewport.width - cardWidth - horizontalPad
      );
      arrowDirection = 'down';
    } else {
      cardTop = Math.max(16, viewport.height - estimatedCardHeight - 20);
      cardLeft = Math.max(horizontalPad, (viewport.width - cardWidth) / 2);
      arrowDirection = targetRect.top < cardTop ? 'up' : 'down';
    }
  }

  const stepDescription =
    currentStep.id === 'task-zero' && isZeroTaskCompleted
      ? 'Great job — Task 0 is already completed! You can now start Project 01 anytime.'
      : currentStep.description;

  const nextLabel =
    currentStep.id === 'task-zero'
      ? isZeroTaskCompleted
        ? 'Finish Guide'
        : 'Next: Complete Task 0'
      : isLastStep
        ? 'Finish'
        : 'Next';

  return createPortal(
    <div className="fixed inset-0 z-[110]" role="dialog" aria-modal="true" aria-label="Dashboard walkthrough">
      {/* Transparent click catcher (no blur) */}
      <div className={`fixed inset-0 ${targetRect ? 'bg-transparent' : 'bg-slate-950/45'}`} />

      {/* Crisp spotlight ring: keeps the highlighted target 100% unblurred & bright */}
      {targetRect && (
        <div
          className="pointer-events-none fixed z-[111] rounded-2xl border-2 border-amber-400 shadow-[0_0_0_9999px_rgba(15,23,42,0.48),0_0_24px_rgba(251,191,36,0.65)] transition-all duration-200"
          style={{
            top: Math.max(4, targetRect.top - 4),
            left: Math.max(4, targetRect.left - 4),
            width: targetRect.width + 8,
            height: targetRect.height + 8,
          }}
        />
      )}

      {/* Animated Arrow + Guide Card */}
      <div
        className="fixed z-[112] transition-all duration-200"
        style={{
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
        }}
      >
        {targetRect && arrowDirection === 'up' && (
          <div className="mb-1.5 flex justify-center">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-lg animate-bounce">
              <ArrowUp className="h-5 w-5 stroke-[2.75]" />
            </span>
          </div>
        )}

        <div className="relative rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xl">
          {targetRect && arrowDirection === 'right' && (
            <span className="absolute -right-10 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-lg animate-pulse">
              <ArrowRight className="h-5 w-5 stroke-[2.75]" />
            </span>
          )}

          <div className="flex items-start justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-indigo-700">
              <Sparkles className="h-3 w-3" />
              <span>
                Step {stepIndex + 1} of {steps.length}
              </span>
            </div>
            <button
              type="button"
              onClick={handleSkip}
              aria-label="Skip guide"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <h3 className="mt-2.5 text-base font-extrabold text-slate-900">{currentStep.title}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{stepDescription}</p>

          <div className="mt-4 flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={handleSkip}
              className="rounded-xl px-3.5 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
            >
              Skip
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D61FF] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-blue-500/20 hover:bg-[#1650D4] transition-colors"
            >
              <span>{nextLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {targetRect && arrowDirection === 'down' && (
          <div className="mt-1.5 flex justify-center">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-lg animate-bounce">
              <ArrowDown className="h-5 w-5 stroke-[2.75]" />
            </span>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
