'use client';

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Award, Calendar, CheckCircle2, Clock, Sparkles, X } from 'lucide-react';
import { UserProfile } from '@/lib/types';

interface InternshipCongratsModalProps {
  user: UserProfile;
  isOpen: boolean;
  hasPendingZeroTask?: boolean;
  onClose: () => void;
}

export function computeInternshipProgramDates(joinedOn?: string): {
  startDateLabel: string;
  endDateLabel: string;
} {
  let start = new Date();
  const raw = joinedOn?.trim();

  if (raw) {
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
    if (isoMatch) {
      start = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    } else {
      const parsed = new Date(raw);
      if (!Number.isNaN(parsed.getTime())) {
        start = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
      }
    }
  } else {
    start = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  }

  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 30);

  const formatter = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return {
    startDateLabel: formatter.format(start),
    endDateLabel: formatter.format(end),
  };
}

export const InternshipCongratsModal: React.FC<InternshipCongratsModalProps> = ({
  user,
  isOpen,
  hasPendingZeroTask = false,
  onClose,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const { startDateLabel, endDateLabel } = computeInternshipProgramDates(user.joinedOn);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    if (!shouldReduceMotion) {
      try {
        void confetti({
          particleCount: 55,
          spread: 68,
          origin: { y: 0.58 },
          colors: ['#1D61FF', '#10B981', '#F59E0B', '#6366F1'],
        });
      } catch {
        // Confetti is purely decorative.
      }
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, shouldReduceMotion]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.25 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[115] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
          role="presentation"
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label="Congratulations on starting your 1 month internship program"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
            transition={shouldReduceMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 320, damping: 24 }}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* Subtle top executive banner */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#0B1D3A] via-[#122B56] to-[#1D61FF] px-6 pb-7 pt-6 text-white">
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-amber-400/20 blur-2xl" />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close congratulations popup"
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>

              <motion.div
                initial={shouldReduceMotion ? false : { scale: 0.6, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 16, delay: 0.08 }}
                className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-amber-300 shadow-lg backdrop-blur-md"
              >
                <Award className="h-6 w-6" />
              </motion.div>

              <div className="mt-4 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-100">
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  <span>1 Month Internship Program</span>
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight text-white">
                  Congratulations, {user.name.split(' ')[0]}!
                </h2>
                <p className="text-xs leading-relaxed text-blue-100/90">
                  You are officially enrolled in the <strong className="text-white">{user.domain}</strong> 1-month virtual internship.
                </p>
              </div>
            </div>

            {/* Body: Start & End Date Timeline */}
            <div className="space-y-5 p-6">
              <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <span>Program Schedule</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-700">
                    <Clock className="h-3 w-3" />
                    30 Days
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <Calendar className="h-3 w-3 text-emerald-600" />
                      <span>Start Date</span>
                    </div>
                    <p className="mt-1 text-sm font-extrabold text-slate-900">{startDateLabel}</p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <Calendar className="h-3 w-3 text-[#1D61FF]" />
                      <span>End Date</span>
                    </div>
                    <p className="mt-1 text-sm font-extrabold text-slate-900">{endDateLabel}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Intern ID: <strong className="font-extrabold">{user.internId}</strong> · Verified Active</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1D61FF] px-5 py-3 text-xs font-extrabold text-white shadow-md shadow-blue-500/20 transition hover:bg-[#1650D4]"
              >
                <span>{hasPendingZeroTask ? 'Continue to Complete Task 0' : 'Start My Internship'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
