'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  Loader2,
  MessageSquareHeart,
  Send,
  Star,
  AlertCircle,
} from 'lucide-react';
import { DashboardNavbar } from '@/components/layout/DashboardNavbar';
import { useAuth } from '@/lib/authContext';
import { errorMessage } from '@/lib/errorMessage';
import { getMyStudentFeedback, submitStudentFeedback } from '@/lib/supabase/queries';
import type { FeedbackCategory, FeedbackStatus, StudentFeedbackItem } from '@/lib/types';

const CATEGORIES: FeedbackCategory[] = [
  'General',
  'Tasks & Content',
  'Dashboard & UI',
  'Certificate & Payment',
  'Bug Report',
  'Feature Request',
];

const RATING_LABELS: Record<number, string> = {
  1: 'Needs major improvement',
  2: 'Below expectations',
  3: 'Good experience',
  4: 'Very good',
  5: 'Loved it!',
};

const statusBadge: Record<FeedbackStatus, { label: string; style: string }> = {
  NEW: { label: 'Submitted', style: 'bg-blue-50 text-blue-700 border-blue-200' },
  REVIEWED: { label: 'Reviewed by Team', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  RESOLVED: { label: 'Resolved', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

export default function StudentFeedbackPage() {
  const { user } = useAuth();
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [category, setCategory] = useState<FeedbackCategory>('General');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [items, setItems] = useState<StudentFeedbackItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoadingList(true);
    try {
      const data = await getMyStudentFeedback();
      setItems(data);
    } catch (err) {
      console.warn('Could not load student feedback history:', err);
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (subject.trim().length < 3) {
      setSubmitError('Please enter a short subject (at least 3 characters).');
      return;
    }
    if (message.trim().length < 5) {
      setSubmitError('Please write your feedback message (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await submitStudentFeedback({
        rating,
        category,
        subject: subject.trim(),
        message: message.trim(),
        domainName: user?.domain,
        internId: user?.internId,
      });
      setSubject('');
      setMessage('');
      setRating(5);
      setCategory('General');
      setSubmitSuccess('Thank you! Your feedback has been submitted to the InternJourneys admin team.');
      await loadHistory();
    } catch (err: unknown) {
      setSubmitError(errorMessage(err, 'Could not submit feedback. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const activeStars = hoverRating || rating;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col antialiased">
      <DashboardNavbar />

      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <MessageSquareHeart className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-indigo-700 border border-indigo-100">
                Student Feedback
              </span>
              <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Share Your Internship Feedback
              </h1>
              <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-slate-600 leading-relaxed">
                Tell us what you loved, suggest new tasks or features, or report an issue. Every submission goes directly to our Admin Panel.
              </p>
            </div>
          </div>
        </section>

        {/* Feedback Form */}
        <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Rating */}
            <div className="space-y-2">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Overall Experience Rating
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                      className="rounded-lg p-1.5 transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                      <Star
                        className={`h-7 w-7 transition-colors ${
                          star <= activeStars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800">
                  {activeStars}/5 · {RATING_LABELS[activeStars]}
                </span>
              </div>
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Topic Category
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition ${
                      category === cat
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Subject */}
            <div className="space-y-1.5">
              <label htmlFor="feedback-subject" className="block text-xs font-bold text-slate-700">
                Subject
              </label>
              <input
                id="feedback-subject"
                type="text"
                required
                maxLength={150}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Loved the new Python projects / Issue with certificate page"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* Message */}
            <div className="space-y-1.5">
              <label htmlFor="feedback-message" className="block text-xs font-bold text-slate-700">
                Your Feedback
              </label>
              <textarea
                id="feedback-message"
                required
                rows={4}
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share details about your learning experience, tasks, or anything we can improve..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-xs sm:text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {submitError && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {submitSuccess && (
              <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{submitSuccess}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Submit Feedback</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Feedback History */}
        <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-8 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">Your Submitted Feedback</h2>

          {loadingList ? (
            <div className="flex items-center gap-2 py-6 text-xs font-semibold text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
              <span>Loading your feedback history...</span>
            </div>
          ) : items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs font-medium text-slate-500">
              You haven&apos;t submitted any feedback yet. Use the form above to share your thoughts!
            </p>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const badge = statusBadge[item.status] || statusBadge.NEW;
                return (
                  <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                          {item.category}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {item.rating}/5
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.style}`}>
                          {badge.label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                          <Clock3 className="h-3 w-3" />
                          {new Date(item.created_at).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-sm font-extrabold text-slate-900">{item.subject}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">{item.message}</p>

                    {item.admin_note && (
                      <div className="mt-2 rounded-xl border border-indigo-100 bg-indigo-50/80 p-3 text-xs text-indigo-900">
                        <span className="font-extrabold">Admin Response: </span>
                        <span>{item.admin_note}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
