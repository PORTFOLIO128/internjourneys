'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ListTodo, CheckCircle2, Award, ArrowRight, Sparkles } from 'lucide-react';
import { Task } from '@/lib/types';
import { sortTasksBySequence } from '@/lib/taskOrdering';
import { TaskCard } from './TaskCard';
import { TaskDetailModal } from './TaskDetailModal';
import { TaskTutorialModal } from './TaskTutorialModal';

interface QuestLogProps {
  tasks: Task[];
  domainName?: string;
  onTaskSubmit?: (taskId: string, submissionUrl: string) => void;
  onTaskComplete?: (taskId: string) => Promise<void> | void;
  openTaskId?: string | null;
  onOpenTaskHandled?: () => void;
}

export const QuestLog: React.FC<QuestLogProps> = ({
  tasks,
  domainName,
  onTaskSubmit,
  onTaskComplete,
  openTaskId,
  onOpenTaskHandled,
}) => {
  const [filter, setFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [tutorialTask, setTutorialTask] = useState<Task | null>(null);
  const orderedTasks = sortTasksBySequence(tasks);
  const selectedTask = orderedTasks.find((task) => task.id === selectedTaskId) || null;

  useEffect(() => {
    if (!openTaskId) return;
    setSelectedTaskId(openTaskId);
    onOpenTaskHandled?.();
  }, [openTaskId, onOpenTaskHandled]);

  const filteredTasks = orderedTasks.filter((task) => {
    if (filter === 'completed') return task.status === 'Completed';
    if (filter === 'pending') return task.status !== 'Completed';
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Quest Log Header & Filters Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        
        {/* Title & Subtitle */}
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0">
            <ListTodo className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-sans text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              Quest Log
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Track and complete all tasks to finish your internship.
            </p>
          </div>
        </div>

        {/* Filter Segmented Controls */}
        <div className="flex items-center gap-1.5 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60 self-start md:self-auto">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
              filter === 'all'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            All Tasks ({tasks.length})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
              filter === 'completed'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            Completed ({tasks.filter(t => t.status === 'Completed').length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
              filter === 'pending'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            Pending ({tasks.filter(t => t.status !== 'Completed').length})
          </button>
        </div>
      </div>

      {/* Task Grid (Desktop: 4 columns, Tablet: 2 columns, Mobile: 1 column) */}
      {filteredTasks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              domainName={domainName}
              onOpenDetails={(taskToOpen) => setSelectedTaskId(taskToOpen.id)}
              onOpenTutorial={(taskToWatch) => setTutorialTask(taskToWatch)}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No tasks found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are no tasks matching the selected filter criteria right now.
          </p>
        </div>
      )}

      <section className="relative overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-amber-50 p-5 shadow-sm sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-violet-200/50 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-200">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-violet-700">
                <Sparkles className="h-3 w-3" />
                Final step
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">Get your verified certificate</h3>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600">
                Keep submitting your progress. Certificate eligibility is checked against required task completion and verified payment.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/certifications"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-xs font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            Check Certificate
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Task Details Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          domainName={domainName}
          isOpen={!!selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onOpenTutorial={(taskToWatch) => setTutorialTask(taskToWatch)}
          onTaskSubmit={onTaskSubmit}
          onTaskComplete={onTaskComplete}
        />
      )}

      {/* In-App YouTube Video Tutorial Popup */}
      <TaskTutorialModal
        task={tutorialTask}
        domainName={domainName}
        isOpen={Boolean(tutorialTask)}
        onClose={() => setTutorialTask(null)}
      />
    </div>
  );
};
