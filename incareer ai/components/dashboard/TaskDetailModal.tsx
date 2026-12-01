'use client';

import React, { useState } from 'react';
import { Task } from '@/lib/types';
import { Modal } from '@/components/common/Modal';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Link as LinkIcon,
  Upload,
  ArrowRight,
  Loader2,
  Clock,
  Sparkles,
  ExternalLink,
  AlertCircle,
  ClipboardCheck,
  Wrench,
} from 'lucide-react';

interface TaskDetailModalProps {
  task: Task;
  isOpen: boolean;
  onClose: () => void;
  onTaskSubmit?: (taskId: string, submissionUrl: string) => Promise<void> | void;
}

function submissionErrorMessage(error: unknown) {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message;
  }
  return 'Could not submit this task. Please try again.';
}

function getSubmissionPlaceholder(allowedTypes?: string[]) {
  if (!allowedTypes || allowedTypes.length === 0) {
    return {
      label: 'Project / Repository URL',
      placeholder: 'https://github.com/your-username/project-repo',
      hint: 'Paste a public GitHub link, live demo URL, or shareable workspace link.',
    };
  }
  if (allowedTypes.includes('canva_url') || allowedTypes.includes('figma_url')) {
    return {
      label: 'Design / Prototype Link (Figma, Canva, or Google Drive)',
      placeholder: 'https://www.figma.com/file/... or https://www.canva.com/design/...',
      hint: 'Make sure sharing is set to "Anyone with the link can view".',
    };
  }
  if (allowedTypes.includes('colab_url') && !allowedTypes.includes('live_url')) {
    return {
      label: 'GitHub Repository or Google Colab Link',
      placeholder: 'https://github.com/your-username/project or https://colab.research.google.com/...',
      hint: 'If sharing a Colab notebook, set access to "Anyone with the link can view".',
    };
  }
  if (allowedTypes.includes('live_url')) {
    return {
      label: 'Live Demo URL or Public GitHub Repository',
      placeholder: 'https://your-project.vercel.app or https://github.com/your-username/project',
      hint: 'Share your live deployed app URL or public GitHub repository with screenshots.',
    };
  }
  return {
    label: 'Public GitHub Repository URL',
    placeholder: 'https://github.com/your-username/project-repo',
    hint: 'Ensure your GitHub repository is public and includes a clear README.',
  };
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  isOpen,
  onClose,
  onTaskSubmit,
}) => {
  const [submissionUrl, setSubmissionUrl] = useState(task.submissionUrl || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const isLocked = false;
  const isUnderReview = task.internshipStatus === 'VERIFICATION_PENDING' || task.internshipStatus === 'SUBMITTED';
  const submissionMeta = getSubmissionPlaceholder(task.allowedSubmissionTypes);
  const isQuickWin = typeof task.estimatedHours === 'number' && task.estimatedHours <= 2;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submissionUrl.trim()) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      if (onTaskSubmit) {
        await onTaskSubmit(task.id, submissionUrl);
      }
      setSuccessToast(true);
    } catch (error) {
      setSubmitError(submissionErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const prerequisitesList =
    task.guide?.prerequisites && task.guide.prerequisites.length > 0
      ? task.guide.prerequisites
      : task.prerequisites
        ? [task.prerequisites]
        : [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task.title} maxWidth="max-w-2xl">
      <div className="space-y-6">
        {/* Status & Meta Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={task.status} />
            {task.difficulty && (
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                {task.difficulty === 'Advanced' ? 'Capstone' : task.difficulty}
              </span>
            )}
            {task.estimatedHours && (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                  isQuickWin
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {isQuickWin ? <Sparkles className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                {isQuickWin ? `~${task.estimatedHours} hrs · Quick Start` : `~${task.estimatedHours} hrs`}
              </span>
            )}
          </div>
          {!isUnderReview && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Due: <strong className="text-slate-900">{task.dueDate}</strong></span>
            </div>
          )}
        </div>

        {/* What You Will Build */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">What You Will Build</h4>
          <div className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
            <p>{task.description}</p>
            {task.guide?.overview && (
              <p className="text-xs text-slate-600 pt-2 border-t border-slate-200/70">
                <strong className="text-slate-800">Why this matters: </strong>
                {task.guide.overview}
              </p>
            )}
          </div>
        </div>

        {/* Expected Output */}
        {task.guide?.expected_output && (
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Expected Final Result
            </h4>
            <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed bg-emerald-50/80 p-4 rounded-xl border border-emerald-200">
              {task.guide.expected_output}
            </p>
          </div>
        )}

        {/* Before You Start (Prerequisites) */}
        {prerequisitesList.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Before You Start (Setup Needed)
            </h4>
            <div className="bg-amber-50/70 rounded-xl p-4 border border-amber-200/80 space-y-1.5">
              {prerequisitesList.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-amber-950 font-medium">
                  <Wrench className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step-by-Step How-To Guide */}
        {task.guide?.steps && task.guide.steps.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Step-by-Step How To Do It
            </h4>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3.5">
              {task.guide.steps.map((step) => (
                <div key={step.step} className="flex gap-3 text-xs text-slate-700">
                  <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-extrabold shrink-0">
                    {step.step}
                  </span>
                  <div>
                    <p className="font-extrabold text-slate-900">{step.title}</p>
                    <p className="mt-1 leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Deliverables */}
        {task.keyFeatures && task.keyFeatures.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">What You Need To Submit</h4>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2">
              {task.keyFeatures.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Learning Objective */}
        {task.learningObjective && (
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">What You Will Learn</h4>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-indigo-50 p-4 rounded-xl border border-indigo-100">
              {task.learningObjective}
            </p>
          </div>
        )}

        {/* Tools & Helpful Free Links */}
        {((task.tools && task.tools.length > 0) ||
          (task.guide?.recommended_resources && task.guide.recommended_resources.length > 0)) && (
          <div className="space-y-3">
            {task.tools && task.tools.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Tools</h4>
                <div className="flex flex-wrap gap-2">
                  {task.tools.map((tool) => (
                    <span key={tool} className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {task.guide?.recommended_resources && task.guide.recommended_resources.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Helpful Free Resources</h4>
                <div className="flex flex-wrap gap-2">
                  {task.guide.recommended_resources.map((res) => (
                    <a
                      key={res.url}
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 text-xs font-bold transition-colors"
                    >
                      <span>{res.title}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Common Mistakes to Avoid */}
        {task.guide?.common_mistakes && task.guide.common_mistakes.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Common Mistakes to Avoid</h4>
            <div className="bg-rose-50/70 rounded-xl p-4 border border-rose-200/70 space-y-2">
              {task.guide.common_mistakes.map((mistake, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-rose-900 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{mistake}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submission Checklist */}
        {task.guide?.submission_checklist && task.guide.submission_checklist.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Before You Submit Checklist</h4>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2">
              {task.guide.submission_checklist.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                  <ClipboardCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Evaluation Criteria */}
        {task.evaluationCriteria && task.evaluationCriteria.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">How Your Work Is Checked</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {task.evaluationCriteria.map((criterion) => (
                <div key={criterion.criterion} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <p className="text-xs font-extrabold text-slate-900">{criterion.criterion} · {criterion.weight}%</p>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{criterion.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {isLocked ? (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <AlertTriangle className="w-5 h-5 text-slate-500 shrink-0" />
              <span>Task Locked</span>
            </div>
            <p className="text-xs leading-relaxed">
              This task will unlock as soon as the previous submission is sent for review. You can continue working while it is under review.
            </p>
          </div>
        ) : isUnderReview ? (
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-blue-800">
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
              <span>Verification Pending</span>
            </div>
            <p className="text-xs text-blue-700 font-medium">
              Your submission is queued for automatic verification in about 2 minutes. Please allow up to 10 minutes for the status to update.
            </p>
          </div>
        ) : task.status === 'Completed' ? (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Task Submission Completed</span>
            </div>
            {task.submissionUrl && (
              <p className="text-xs text-emerald-700 font-medium break-all">
                Submitted URL: <a href={task.submissionUrl} target="_blank" rel="noreferrer" className="underline">{task.submissionUrl}</a>
              </p>
            )}
          </div>
        ) : (
          /* Submission Form */
          <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t border-slate-100">
            {submitError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">{submitError}</p>}
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Submit Project Deliverable</h4>

            <div>
              <label htmlFor="task-submission-url" className="block text-xs font-semibold text-slate-700 mb-1">
                {submissionMeta.label}
              </label>
              <div className="relative">
                <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="task-submission-url"
                  type="url"
                  required
                  placeholder={submissionMeta.placeholder}
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 text-xs text-slate-900 font-medium outline-none transition-all"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">{submissionMeta.hint}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Project Screenshots / Documentation (Optional)
              </label>
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-5 text-center hover:border-indigo-400 bg-slate-50/50 transition-colors cursor-pointer">
                <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1.5" />
                <p className="text-xs font-semibold text-slate-700">Include screenshots directly in your README or Drive folder</p>
                <p className="text-[11px] text-slate-400 mt-0.5">GitHub README screenshots or public Drive links verify fastest</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md disabled:opacity-50 transition-all"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Work...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Work</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {successToast && (
          <div role="status" className="p-3 bg-emerald-600 text-white rounded-xl text-xs font-bold text-center animate-in fade-in duration-200">
            Submission received. This task will update automatically after verification.
          </div>
        )}
      </div>
    </Modal>
  );
};
