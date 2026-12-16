'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Loader2,
  MessageSquareHeart,
  Search,
  Star,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { StatCard } from '@/components/admin/StatCard';
import { getAdminFeedbackPage, updateAdminFeedbackStatus } from '@/lib/supabase/queries';
import { errorMessage } from '@/lib/errorMessage';
import type { FeedbackStatus, StudentFeedbackItem } from '@/lib/types';

type FilterStatus = 'ALL' | FeedbackStatus;
const PAGE_SIZE = 25;

const statusStyles: Record<FeedbackStatus, string> = {
  NEW: 'bg-blue-100 text-blue-700 border-blue-200',
  REVIEWED: 'bg-amber-100 text-amber-800 border-amber-200',
  RESOLVED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
};

export default function AdminFeedbackPage() {
  const [items, setItems] = useState<StudentFeedbackItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [summary, setSummary] = useState({
    totalCount: 0,
    newCount: 0,
    reviewedCount: 0,
    resolvedCount: 0,
    avgRating: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminFeedbackPage({
        status: filterStatus,
        search: searchQuery.trim(),
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      });
      setItems(data.items);
      setHasMore(data.hasMore);
      setSummary(data.summary);
      setNoteDrafts((prev) => {
        const next = { ...prev };
        for (const item of data.items) {
          if (next[item.id] === undefined) {
            next[item.id] = item.admin_note || '';
          }
        }
        return next;
      });
    } catch (err: unknown) {
      setError(errorMessage(err, 'Could not load student feedback.'));
    } finally {
      setLoading(false);
    }
  }, [filterStatus, searchQuery, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadFeedback();
    }, searchQuery ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [loadFeedback, searchQuery]);

  const handleStatusUpdate = async (item: StudentFeedbackItem, nextStatus: FeedbackStatus) => {
    setSavingId(item.id);
    setError('');
    try {
      const updated = await updateAdminFeedbackStatus(
        item.id,
        nextStatus,
        noteDrafts[item.id] ?? item.admin_note ?? ''
      );
      setItems((prev) => prev.map((row) => (row.id === item.id ? updated : row)));
      await loadFeedback();
    } catch (err: unknown) {
      setError(errorMessage(err, 'Could not update feedback status.'));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader
        icon={MessageSquareHeart}
        badge="Student Voice"
        title="Student Feedback"
        subtitle="Review ratings, feature suggestions, and bug reports submitted by students."
        action={
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search student, subject, domain..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(0);
              }}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-white text-xs font-medium text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Total Feedback"
          value={summary.totalCount}
          icon={MessageSquareHeart}
          accent="indigo"
        />
        <StatCard
          label="New / Unread"
          value={summary.newCount}
          icon={Clock3}
          accent="amber"
        />
        <StatCard
          label="Resolved"
          value={summary.resolvedCount}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Average Rating"
          value={summary.avgRating ? `${summary.avgRating} / 5` : '—'}
          icon={Star}
          accent="sky"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'NEW', 'REVIEWED', 'RESOLVED'] as FilterStatus[]).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => {
              setFilterStatus(status);
              setPage(0);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
              filterStatus === status
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {status === 'ALL'
              ? `All (${summary.totalCount})`
              : status === 'NEW'
                ? `New (${summary.newCount})`
                : status === 'REVIEWED'
                  ? `Reviewed (${summary.reviewedCount})`
                  : `Resolved (${summary.resolvedCount})`}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Feedback List */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <Loader2 className="w-7 h-7 animate-spin text-indigo-600 mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Loading feedback...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
          <MessageSquareHeart className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No feedback entries found</h3>
          <p className="text-xs text-slate-500">Try clearing your search or switching status filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const isSaving = savingId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-card space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-slate-900">{item.student_name}</span>
                      {item.intern_id && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                          {item.intern_id}
                        </span>
                      )}
                      {item.domain_name && (
                        <span className="rounded-full bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                          {item.domain_name}
                        </span>
                      )}
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                        {item.category}
                      </span>
                    </div>
                    {item.student_email && (
                      <p className="text-[11px] font-medium text-slate-500">{item.student_email}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-extrabold text-amber-800">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {item.rating}/5
                    </span>
                    <span className={`rounded-full border px-2.5 py-1 text-[11px] font-extrabold ${statusStyles[item.status]}`}>
                      {item.status}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {new Date(item.created_at).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 space-y-1">
                  <h3 className="text-sm font-extrabold text-slate-900">{item.subject}</h3>
                  <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">{item.message}</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center pt-1">
                  <input
                    type="text"
                    placeholder="Optional admin note / reply visible to student..."
                    value={noteDrafts[item.id] ?? ''}
                    onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleStatusUpdate(item, 'REVIEWED')}
                      className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                    >
                      Mark Reviewed
                    </button>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleStatusUpdate(item, 'RESOLVED')}
                      className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {isSaving ? 'Saving...' : 'Mark Resolved'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Pagination */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <span className="text-xs font-semibold text-slate-500">Page {page + 1}</span>
            <button
              type="button"
              disabled={!hasMore}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
