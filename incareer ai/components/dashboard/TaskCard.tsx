'use client';

import React from 'react';
import { Calendar, CheckCircle2, ArrowRight, Linkedin, Award, Clock3, BookOpen, Sparkles } from 'lucide-react';
import { Task } from '@/lib/types';
import { StatusBadge } from '@/components/common/StatusBadge';

interface TaskCardProps {
  task: Task;
  onOpenDetails?: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onOpenDetails }) => {
  const isCompleted = task.status === 'Completed';
  const isUnderReview = task.internshipStatus === 'VERIFICATION_PENDING' || task.internshipStatus === 'SUBMITTED';
  const isQuickWin = typeof task.estimatedHours === 'number' && task.estimatedHours <= 2 && !isCompleted;

  return (
    <div
      onClick={() => onOpenDetails && onOpenDetails(task)}
      className="relative flex flex-col justify-between bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-card hover:shadow-card-hover transition-shadow cursor-pointer"
    >
      <div>
        {/* Top Header: Badge & Status */}
        <div className="flex items-center justify-between gap-2 mb-3">
          {/* Number / Icon Avatar */}
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm border border-indigo-100">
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
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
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
        <div className="space-y-1 mb-3 text-xs">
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
        <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 leading-snug">
          {task.title}
        </h3>

        {/* Task Description */}
        <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-3">
          {task.shortDescription || task.description}
        </p>

        {/* Key Features / Deliverables List (if available) */}
        {task.keyFeatures && task.keyFeatures.length > 0 && (
          <div className="mb-4 pt-3 border-t border-slate-100 space-y-1.5">
            <p className="text-[11px] font-bold tracking-wide uppercase text-slate-400">What You Submit</p>
            <ul className="space-y-1">
              {task.keyFeatures.slice(0, 3).map((feat, idx) => (
                <li key={idx} className="text-xs text-slate-600 flex items-start gap-1.5">
                  <span className="text-indigo-500 font-bold">•</span>
                  <span className="truncate">{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Bottom Status / Action Box */}
      <div className="mt-4">
        {isCompleted && (
          <div className="w-full py-2.5 px-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 font-bold text-xs flex items-center justify-center gap-2 shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Completed Successfully!</span>
          </div>
        )}

        {isUnderReview && (
          <div className="w-full rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs font-bold text-blue-800 flex items-center justify-center gap-2">
            <Clock3 className="h-4 w-4" />
            <span>Waiting for verification</span>
          </div>
        )}
        {!isCompleted && !isUnderReview && (
          <button
            type="button"
            className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>View Guide & Submit</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
