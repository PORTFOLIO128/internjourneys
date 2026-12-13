'use client';

import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  CalendarDays,
  Mail,
  Phone,
  GraduationCap,
  Building2,
  X,
  CheckCircle2,
  UserCog,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { UserProfile } from '@/lib/types';
import { getAdminStudents, setStudentEnrollmentStatus } from '@/lib/supabase/queries';
import { errorMessage } from '@/lib/errorMessage';

const PAGE_SIZE = 50;

const statusStyles: Record<UserProfile['status'], string> = {
  Active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Completed: 'bg-sky-100 text-sky-700 border-sky-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
};

function indiaDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateScope, setDateScope] = useState<'exact' | 'all'>('exact');
  const [dateValue, setDateValue] = useState('');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [selected, setSelected] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (dateScope === 'exact' && !dateValue) {
      setDateValue(indiaDateKey());
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setStudents([]);
      setHasMore(false);
      setError(null);
      try {
        const result = await getAdminStudents({
          date: dateScope === 'all' ? null : dateValue,
          search: searchQuery.trim(),
          limit: PAGE_SIZE,
          offset: page * PAGE_SIZE,
        });
        if (active) {
          setStudents(result.students);
          setHasMore(result.hasMore);
        }
      } catch (err: unknown) {
        if (!active) return;
        console.error('Could not fetch admin students:', err);
        setError(errorMessage(err, 'Could not load students.'));
      } finally {
        if (active) setLoading(false);
      }
    }, searchQuery ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [dateScope, dateValue, page, searchQuery]);

  const updateStatus = async (target: UserProfile) => {
    const nextStatus: UserProfile['status'] = target.status === 'Active' ? 'Inactive' : 'Active';
    setSavingId(target.internId);
    try {
      if (!target.id) throw new Error('Student record is missing its account identifier.');
      await setStudentEnrollmentStatus(target.id, nextStatus === 'Active');
      const refreshed = students.map((s) =>
        s.internId === target.internId ? { ...s, status: nextStatus } : s
      );
      setStudents(refreshed);
      if (selected && selected.internId === target.internId) {
        setSelected({ ...selected, status: nextStatus });
      }
    } catch (err: unknown) {
      console.error('Failed to update student status:', err);
      alert(errorMessage(err, 'Failed to update student status.'));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader
        icon={Users}
        badge="Student Management"
        title="Students"
        subtitle={`${students.length} students on this page${hasMore ? ' · More results available' : ''}.`}
        action={
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search by name, ID or domain..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(0);
              }}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 text-xs text-slate-900 outline-none transition-all"
            />
          </div>
        }
      />

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <section aria-label="Filter students by joined date" className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-end">
        <label className="text-xs font-bold text-slate-600">
          Student records
          <select
            value={dateScope}
            onChange={(event) => {
              setDateScope(event.target.value as 'exact' | 'all');
              setPage(0);
            }}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="exact">Exact joined date</option>
            <option value="all">All students</option>
          </select>
        </label>
        <label className="text-xs font-bold text-slate-600">
          Joined date
          <input
            type="date"
            value={dateValue}
            onChange={(event) => {
              setDateValue(event.target.value);
              setPage(0);
            }}
            disabled={dateScope === 'all'}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 disabled:bg-slate-50"
          />
        </label>
        <p className="flex items-center gap-2 text-xs font-medium text-slate-500 sm:col-span-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-indigo-600" />
          {dateScope === 'all' ? 'Showing records from all dates.' : `Showing records joined on ${dateValue || 'the selected date'}.`}
        </p>
      </section>

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-card overflow-hidden">
        <div role="region" aria-label="Student records table; scroll horizontally to view all columns" tabIndex={0} className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider font-bold text-slate-400">
                <th className="pb-3 pr-4">Student</th>
                <th className="pb-3 pr-4">Intern ID</th>
                <th className="pb-3 pr-4">Domain</th>
                <th className="pb-3 pr-4">Domain history</th>
                <th className="pb-3 pr-4">College</th>
                <th className="pb-3 pr-4">Joined</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.internId} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                        {s.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{s.name}</p>
                        <p className="text-[11px] text-slate-500 font-medium">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-xs font-mono font-bold text-indigo-600">{s.internId}</td>
                  <td className="py-3.5 pr-4 text-xs font-semibold text-slate-700">{s.domain}</td>
                  <td className="max-w-[220px] py-3.5 pr-4">
                    <p className="text-xs font-extrabold text-slate-800">{s.totalInternships} domains</p>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                      {s.internshipDomains?.join(' · ') || 'No domain history'}
                    </p>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-slate-500 max-w-[180px] truncate">{s.college}</td>
                  <td className="py-3.5 pr-4 text-xs text-slate-500 whitespace-nowrap">{s.joinedOn}</td>
                  <td className="py-3.5 pr-4">
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${statusStyles[s.status] || statusStyles.Active}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => setSelected(s)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
                    >
                      <UserCog className="w-3.5 h-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-xs font-medium text-slate-400">
                    {loading ? 'Loading students…' : error ? 'Could not load students.' : 'No students match your search.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-slate-500">Showing up to {PAGE_SIZE} student records per page.</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              disabled={page === 0 || loading}
              className="min-h-10 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="inline-flex min-h-10 items-center px-2 text-xs font-semibold text-slate-600">Page {page + 1}</span>
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={!hasMore || loading}
              className="min-h-10 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Student Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-br from-[#0F0E38] to-[#1E1B4B] p-6 text-white flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center font-bold text-lg">
                  {selected.initials}
                </div>
                <div>
                  <h3 className="text-lg font-extrabold">{selected.name}</h3>
                  <p className="text-xs text-indigo-200 font-semibold">{selected.domain}</p>
                  <p className="text-[11px] font-mono text-indigo-300 mt-0.5">{selected.internId}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 rounded-xl hover:bg-white/10 text-indigo-200" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400 font-semibold">Email</p>
                    <p className="text-xs font-semibold text-slate-900 truncate">{selected.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <p className="text-[11px] text-slate-400 font-semibold">Phone</p>
                    <p className="text-xs font-semibold text-slate-900">{selected.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <p className="text-[11px] text-slate-400 font-semibold">College</p>
                    <p className="text-xs font-semibold text-slate-900">{selected.college}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <p className="text-[11px] text-slate-400 font-semibold">Graduation</p>
                    <p className="text-xs font-semibold text-slate-900">{selected.graduationYear}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold">Internships</p>
                  <p className="text-sm font-bold text-slate-900">{selected.completedInternships} / {selected.totalInternships} completed</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${statusStyles[selected.status] || statusStyles.Active}`}>
                  {selected.status}
                </span>
              </div>

              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
                <p className="text-[11px] font-semibold text-indigo-700">Domains studied ({selected.totalInternships})</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selected.internshipDomains?.length ? selected.internshipDomains.map((domain) => (
                    <span key={domain} className="rounded-full border border-indigo-100 bg-white px-3 py-1 text-[11px] font-bold text-indigo-800">
                      {domain}
                    </span>
                  )) : (
                    <span className="text-xs text-slate-500">No domain enrollments yet.</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setSelected(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => updateStatus(selected)}
                  disabled={savingId === selected.internId}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-colors disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {savingId === selected.internId ? 'Saving...' : selected.status === 'Active' ? 'Deactivate Intern' : 'Activate Intern'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
