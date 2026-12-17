'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Linkedin, Loader2, Youtube } from 'lucide-react';
import { Task } from '@/lib/types';
import { Modal } from '@/components/common/Modal';
import { ChatGptIcon } from '@/components/common/ChatGptIcon';
import { buildChatGptHelpUrl, buildChatGptTaskPrompt } from '@/lib/tasks/taskResources';
import { useAuth } from '@/lib/authContext';
import { createOfferLetterPdf, offerLetterFileName } from '@/utils/offerLetterGenerator';

interface TaskDetailModalProps {
  task: Task;
  domainName?: string;
  isOpen: boolean;
  onClose: () => void;
  onOpenTutorial?: (task: Task) => void;
  onTaskSubmit?: (taskId: string, submissionUrl: string) => Promise<void> | void;
  onTaskComplete?: (taskId: string) => Promise<void> | void;
}

function getErrorMessage(error: unknown) {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message;
  }
  return 'Could not submit this task. Please try again.';
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  domainName,
  isOpen,
  onClose,
  onOpenTutorial,
  onTaskSubmit,
  onTaskComplete,
}) => {
  const { user } = useAuth();
  const [submissionUrl, setSubmissionUrl] = useState(task.submissionUrl || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isDownloadingOffer, setIsDownloadingOffer] = useState(false);
  const [offerDownloaded, setOfferDownloaded] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const isOfferLetterTask = task.taskSlug === 'download-and-share-offer-letter';
  const isUnderReview = task.internshipStatus === 'VERIFICATION_PENDING' || task.internshipStatus === 'SUBMITTED';

  useEffect(() => {
    setSubmissionUrl(task.submissionUrl || '');
    setSubmitted(false);
    setOfferDownloaded(false);
    setError('');
  }, [task.id, task.submissionUrl]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (!onTaskSubmit) throw new Error('Task submission is unavailable. Please try again later.');
      await onTaskSubmit(task.id, submissionUrl.trim());
      setSubmitted(true);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadOfferLetter = async () => {
    if (!user) {
      setError('Could not load your profile details for the offer letter.');
      return;
    }
    setError('');
    setIsDownloadingOffer(true);
    try {
      const doc = await createOfferLetterPdf({
        name: user.name,
        domain: user.domain,
        internId: user.internId,
        joinedOn: user.joinedOn,
      });
      doc.save(offerLetterFileName(user.internId));
      setOfferDownloaded(true);
    } catch (downloadError) {
      setError(getErrorMessage(downloadError));
    } finally {
      setIsDownloadingOffer(false);
    }
  };

  const handleOfferLetterComplete = async () => {
    setError('');
    setIsCompleting(true);
    try {
      if (!onTaskComplete) throw new Error('Task completion is unavailable. Please try again later.');
      await onTaskComplete(task.id);
      setSubmitted(true);
    } catch (completeError) {
      setError(getErrorMessage(completeError));
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task.title} maxWidth="max-w-xl">
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-slate-600">
          {task.shortDescription || task.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenTutorial && (
            <button
              type="button"
              onClick={() => onOpenTutorial(task)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 transition-colors hover:bg-rose-100"
            >
              <Youtube className="h-4 w-4 shrink-0" />
              <span>Watch Task Tutorial</span>
            </button>
          )}
          <a
            href={buildChatGptHelpUrl(task, domainName || user?.domain)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              const prompt = buildChatGptTaskPrompt(task, domainName || user?.domain);
              try {
                void navigator.clipboard?.writeText(prompt);
              } catch {
                // Clipboard write is best-effort.
              }
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-800 transition-colors hover:bg-emerald-100"
          >
            <ChatGptIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Ask Help with ChatGPT</span>
          </a>
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        {task.status === 'Completed' || submitted ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-800" role="status">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            {task.status === 'Completed' ? 'Task completed.' : 'Submitted for review.'}
          </div>
        ) : isUnderReview ? (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm font-semibold text-blue-800" role="status">
            Your submission is being reviewed. Allow up to 10 minutes for the status to update.
          </div>
        ) : isOfferLetterTask ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 space-y-2 text-xs text-slate-700">
              <p className="font-extrabold text-indigo-900 uppercase tracking-wide text-[11px]">
                Quick 3-Step Guide to Complete Task 0
              </p>
              <ol className="list-decimal pl-4 space-y-1.5 font-medium">
                <li>Click <strong>Download Offer Letter</strong> below to save your official PDF.</li>
                <li>Click <strong>Open LinkedIn</strong> and share a post announcing your internship (attach your offer letter if you wish).</li>
                <li>Return here and click <strong>Mark as completed</strong> to unlock the next tasks!</li>
              </ol>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => void handleDownloadOfferLetter()}
                disabled={isDownloadingOffer}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-800 hover:bg-blue-100 disabled:opacity-60"
              >
                {isDownloadingOffer ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : offerDownloaded ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {isDownloadingOffer
                  ? 'Downloading...'
                  : offerDownloaded
                    ? 'Offer Letter Downloaded'
                    : 'Download Offer Letter'}
              </button>
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold text-sky-800 hover:bg-sky-100"
              >
                <Linkedin className="h-4 w-4" />
                Open LinkedIn
              </a>
            </div>
            <button
              type="button"
              onClick={() => void handleOfferLetterComplete()}
              disabled={isCompleting || !onTaskComplete}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-700 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCompleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              {isCompleting ? 'Saving...' : 'Mark as completed'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="task-submission-url" className="mb-1.5 block text-sm font-bold text-slate-700">
                Submission URL
              </label>
              <input
                id="task-submission-url"
                type="url"
                required
                value={submissionUrl}
                onChange={(event) => setSubmissionUrl(event.target.value)}
                placeholder="https://github.com/your-project"
                className="min-h-11 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-10 rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-indigo-700 px-5 py-2 text-sm font-extrabold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit for Review
              </button>
            </div>
          </form>
        )}

        {(task.status === 'Completed' || submitted) && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-10 rounded-lg bg-indigo-700 px-5 py-2 text-sm font-extrabold text-white hover:bg-indigo-800"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};
