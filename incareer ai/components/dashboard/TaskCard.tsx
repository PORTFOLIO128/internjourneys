'use client';

import React from 'react';
import { Calendar, CheckCircle2, ArrowRight, Linkedin, Award, Clock3, BookOpen, Sparkles, Youtube } from 'lucide-react';
import { Task } from '@/lib/types';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ChatGptIcon } from '@/components/common/ChatGptIcon';
import { buildChatGptHelpUrl, buildChatGptTaskPrompt } from '@/lib/tasks/taskResources';

interface TaskCardProps {
  task: Task;
  domainName?: string;
  onOpenDetails?: (task: Task) => void;
  onOpenTutorial?: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  domainName,
  onOpenDetails,
  onOpenTutorial,
}) => {
  const isCompleted = task.status === 'Completed';
  const isOfferLetterTask = task.taskSlug === 'download-and-share-offer-letter';
  const isUnderReview = task.internshipStatus === 'VERIFICATION_PENDING' || task.internshipStatus === 'SUBMITTED';
  const isQuickWin = typeof task.estimatedHours === 'number' && task.estimatedHours <= 2 && !isCompleted;
  const taskPalette = [
    { tag: 'bg-emerald-50 text-emerald-700' },
    { tag: 'bg-blue-50 text-blue-700' },
    { tag: 'bg-violet-50 text-violet-700' },
    { tag: 'bg-amber-50 text-amber-700' },
    { tag: 'bg-cyan-50 text-cyan-700' },
  ];
  const palette = isCompleted
    ? taskPalette[0]
    : taskPalette[Math.abs(Number(task.taskNumber) || 0) % taskPalette.length];
  const titleColor = isOfferLetterTask
    ? 'text-sky-700'
    : task.isCertificateTask || task.iconType === 'cert'
      ? 'text-violet-800'
      : 'text-slate-900';
  const chatGptUrl = buildChatGptHelpUrl(task, domainName);

  const handleOpenChatGpt = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
    const prompt = buildChatGptTaskPrompt(task, domainName);
    try {
      void navigator.clipboard?.writeText(prompt);
    } catch {
      // Clipboard write is best-effort alongside URL auto-fill.
    }
  };

  return (
    <div
      data-tour={isOfferLetterTask ? 'task-zero-card' : undefined}
      onClick={() => onOpenDetails && onOpenDetails(task)}
      className="relative flex cursor-pointer flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6"
    >
      <div>
        {/* Top Header: Badge & Status */}
        <div className="flex items-center justify-between gap-2 mb-3">
          {/* Number / Icon Avatar */}
          <div className={`flex h-9 w-9 items-center justify-center rounded-lg border border-white text-sm font-bold shadow-sm ${palette.tag}`}>
            {task.iconType === 'linkedin' ? (
              <Linkedin className="w-5 h-5 fill-indigo-600 text-indigo-600" />
            ) : task.iconType === 'cert' ? (
              <Award className="w-5 h-5 text-indigo-600" />
            ) : (
              <span>{task.taskNumber}</span>
            )}
          </div>

          {/* Status Badge */}
          <StatusBadge status={task.status} />
        </div>

        {/* Difficulty & Time Pill Row */}
        {(task.difficulty || task.estimatedHours) && (
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            {task.difficulty && (
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${palette.tag}`}>
                {task.difficulty === 'Advanced' ? 'Capstone' : task.difficulty}
              </span>
            )}
            {task.estimatedHours && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  isQuickWin
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {isQuickWin && <Sparkles className="w-3 h-3" />}
                {isQuickWin ? `~${task.estimatedHours} hrs · Quick Start` : `~${task.estimatedHours} hrs`}
              </span>
            )}
          </div>
        )}

        {/* Due Date & Submission Metadata */}
        <div className="mb-3 space-y-1 border-b border-slate-100 pb-3 text-xs">
          {!isUnderReview && (
            <div className="flex items-center gap-1.5 font-semibold text-slate-600">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Due Date: <span className="text-slate-900 font-bold">{task.dueDate}</span></span>
            </div>
          )}

          {isUnderReview && (
            <div className="flex items-start gap-1.5 pt-1 text-[11px] font-semibold leading-relaxed text-blue-700">
              <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>Usually verifies in about 2 minutes; allow up to 10 minutes.</span>
            </div>
          )}

          {task.submittedOnTrack && (
            <div className="flex items-center gap-1.5 font-medium text-emerald-600">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Submitted on track</span>
            </div>
          )}
        </div>

        {/* Task Title */}
        <h3 className={`mb-2 font-sans text-base font-extrabold leading-snug sm:text-lg ${titleColor}`}>
          {task.title}
        </h3>

        {/* Task Description */}
        <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-3">
          {task.shortDescription || task.description}
        </p>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpenTutorial?.(task);
            }}
            className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-extrabold text-rose-700 transition-colors hover:bg-rose-100"
          >
            <Youtube className="h-4 w-4 shrink-0" />
            <span>Watch Task Tutorial</span>
          </button>

          <a
            href={chatGptUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOpenChatGpt}
            className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-extrabold text-emerald-800 transition-colors hover:bg-emerald-100"
          >
            <ChatGptIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Ask Help with ChatGPT</span>
          </a>
        </div>

        {task.keyFeatures && task.keyFeatures.length > 0 && (
          <div className="mb-3">
            <h4 className="mb-1.5 font-sans text-[11px] font-extrabold text-blue-700">Key Features:</h4>
            <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600">
              {task.keyFeatures.slice(0, 3).map((feature, index) => (
                <li key={`${task.id}-feature-${index}`}>{feature}</li>
              ))}
            </ul>
          </div>
        )}

        {task.guide?.expected_output && (
          <div className="mb-2">
            <h4 className="mb-1 font-sans text-[11px] font-extrabold text-emerald-600">Expected Outcome:</h4>
            <p className="line-clamp-3 text-xs leading-relaxed text-slate-600">
              {task.guide.expected_output}
            </p>
          </div>
        )}

      </div>

      {/* Bottom Status / Action Box */}
      <div className="mt-auto pt-5">
        {isCompleted && (
          <div className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700 shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Completed Successfully!</span>
          </div>
        )}

        {isUnderReview && (
          <div className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs font-bold text-blue-800">
            <Clock3 className="h-4 w-4" />
            <span>Waiting for verification</span>
          </div>
        )}
        {!isCompleted && !isUnderReview && (
          <button
            type="button"
            className="mx-auto flex min-h-11 min-w-32 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-blue-700 sm:text-sm"
          >
            <BookOpen className="h-4 w-4" />
            <span>{isOfferLetterTask ? 'View Instructions' : 'Submit Work'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
