'use client';

import { useMemo, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Clock,
  Search,
  Send,
  AlertTriangle,
  Wand2,
  BarChart3,
  Loader2,
} from 'lucide-react';
import { TEAM_EMPLOYEES } from '@/lib/employees';
import { saveMonthlyReview } from '@/lib/reviews-store';
import {
  AICoachResult,
  AITeamPulseResult,
  Employee,
  PerformanceReview,
  SessionUser,
} from '@/lib/types';
import { ScoreSelector } from './ScoreSelector';

interface ManagerDashboardProps {
  user: SessionUser;
  reviews: PerformanceReview[];
  onReviewSaved: () => Promise<void>;
}

const AVAILABLE_MONTHS = ['2026-12', '2026-11', '2026-10', '2026-09'];
const DEPARTMENTS = ['All', 'Engineering', 'Quality', 'Logistics', 'Operations', 'Warehousing'];

function formatMonthLabel(ym: string): string {
  const [year, month] = ym.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function ManagerDashboard({ user, reviews, onReviewSaved }: ManagerDashboardProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee>(TEAM_EMPLOYEES[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');

  // Form state
  const [outputQuality, setOutputQuality] = useState(4);
  const [attendance, setAttendance] = useState(4);
  const [teamwork, setTeamwork] = useState(4);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // AI Coach state
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachResult, setCoachResult] = useState<AICoachResult | null>(null);

  // AI Team Pulse state
  const [pulseLoading, setPulseLoading] = useState(false);
  const [pulseResult, setPulseResult] = useState<AITeamPulseResult | null>(null);

  const monthReviewsMap = useMemo(() => {
    const map = new Map<string, PerformanceReview>();
    for (const r of reviews) {
      if (r.review_month === selectedMonth) {
        map.set(r.employee_id, r);
      }
    }
    return map;
  }, [reviews, selectedMonth]);

  const monthReviewsList = useMemo(
    () => Array.from(monthReviewsMap.values()),
    [monthReviewsMap]
  );

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEAM_EMPLOYEES.filter((e) => {
      const matchesDept = departmentFilter === 'All' || e.department === departmentFilter;
      const matchesQuery =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [searchQuery, departmentFilter]);

  const handleSelectEmployee = (emp: Employee) => {
    setSelectedEmployee(emp);
    setCoachResult(null);
    setSaveMessage(null);
    const existing = monthReviewsMap.get(emp.id);
    if (existing) {
      setOutputQuality(existing.output_quality);
      setAttendance(existing.attendance);
      setTeamwork(existing.teamwork);
      setComment(existing.comment);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setComment('');
    }
  };

  const handleMonthChange = (month: string) => {
    setSelectedMonth(month);
    setPulseResult(null);
    setCoachResult(null);
    setSaveMessage(null);
    const existing = reviews.find(
      (r) => r.employee_id === selectedEmployee.id && r.review_month === month
    );
    if (existing) {
      setOutputQuality(existing.output_quality);
      setAttendance(existing.attendance);
      setTeamwork(existing.teamwork);
      setComment(existing.comment);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setComment('');
    }
  };

  const handleRunAICoach = async () => {
    setCoachLoading(true);
    setCoachResult(null);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'coach',
          employeeName: selectedEmployee.name,
          employeeRole: selectedEmployee.role,
          scores: {
            output_quality: outputQuality,
            attendance,
            teamwork,
          },
          draftComment: comment,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as AICoachResult;
        setCoachResult(data);
      }
    } finally {
      setCoachLoading(false);
    }
  };

  const handleRunTeamPulse = async () => {
    setPulseLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'team_pulse',
          month: formatMonthLabel(selectedMonth),
          reviews: monthReviewsList,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as AITeamPulseResult;
        setPulseResult(data);
      }
    } finally {
      setPulseLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setSaveMessage('Please add a written comment before submitting.');
      return;
    }
    setSaving(true);
    setSaveMessage(null);
    try {
      await saveMonthlyReview({
        employee_id: selectedEmployee.id,
        employee_name: selectedEmployee.name,
        employee_role: selectedEmployee.role,
        manager_name: user.name,
        review_month: selectedMonth,
        output_quality: outputQuality,
        attendance,
        teamwork,
        comment,
      });
      await onReviewSaved();
      setSaveMessage(`Saved ${formatMonthLabel(selectedMonth)} check-in for ${selectedEmployee.name}.`);
    } finally {
      setSaving(false);
    }
  };

  const reviewedCount = monthReviewsMap.size;
  const progressPct = Math.round((reviewedCount / TEAM_EMPLOYEES.length) * 100);
  const existingForSelected = monthReviewsMap.get(selectedEmployee.id);
  const currentAvg = ((outputQuality + attendance + teamwork) / 3).toFixed(2);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white p-6 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
              Manager Check-In Console
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              {formatMonthLabel(selectedMonth)} Performance Cycle
            </h1>
            <div className="flex items-center gap-3 max-w-md">
              <div className="flex-1 h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-slate-200 shrink-0">
                {reviewedCount}/{TEAM_EMPLOYEES.length} reviewed ({progressPct}%)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl px-3 py-1.5">
              <label htmlFor="review-month" className="text-xs font-medium text-slate-300">
                Cycle
              </label>
              <select
                id="review-month"
                value={selectedMonth}
                onChange={(e) => handleMonthChange(e.target.value)}
                className="bg-transparent text-sm font-semibold text-white focus:outline-none cursor-pointer"
              >
                {AVAILABLE_MONTHS.map((m) => (
                  <option key={m} value={m} className="text-slate-900">
                    {formatMonthLabel(m)}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleRunTeamPulse}
              disabled={pulseLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 text-white px-4 py-2.5 text-sm font-semibold shadow-md shadow-indigo-500/25 transition-all cursor-pointer disabled:opacity-60"
            >
              {pulseLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <BarChart3 className="w-4 h-4" />
              )}
              AI Team Pulse
            </button>
          </div>
        </div>
      </div>

      {/* AI Team Pulse Output */}
      {pulseResult && (
        <div className="bg-gradient-to-r from-indigo-50 via-sky-50 to-white rounded-2xl border border-indigo-200 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-indigo-950 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              AI Team Pulse · {formatMonthLabel(selectedMonth)}
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-indigo-200 text-indigo-700">
              {pulseResult.source === 'gemini' ? 'Gemini AI' : 'Smart Heuristic Fallback'}
            </span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{pulseResult.summary}</p>
          {(pulseResult.highlights.length > 0 || pulseResult.coachingPriorities.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 pt-3 border-t border-indigo-100">
              <div className="bg-white/80 rounded-xl p-3 border border-emerald-100">
                <div className="text-xs font-bold uppercase tracking-wide text-emerald-700 mb-1">
                  Highlights
                </div>
                <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                  {pulseResult.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-white/80 rounded-xl p-3 border border-amber-100">
                <div className="text-xs font-bold uppercase tracking-wide text-amber-700 mb-1">
                  Coaching Priorities
                </div>
                <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                  {pulseResult.coachingPriorities.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Grid: Left Roster (20 Employees) + Right Review Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Team Roster */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900">
              Team Roster ({filteredEmployees.length})
            </h2>
            <span className="text-xs text-slate-500">Click to review</span>
          </div>

          <div className="relative mb-2.5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name, role, or department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {/* Department Filter Pills */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {DEPARTMENTS.map((dept) => {
              const active = departmentFilter === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setDepartmentFilter(dept)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredEmployees.map((emp) => {
              const rev = monthReviewsMap.get(emp.id);
              const isSelected = selectedEmployee.id === emp.id;
              return (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => handleSelectEmployee(emp)}
                  className={`w-full text-left rounded-xl p-3 border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50/90 border-sky-400 shadow-xs ring-1 ring-sky-400/30'
                      : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected
                          ? 'bg-gradient-to-br from-sky-600 to-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {emp.avatarInitials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {emp.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {emp.role} · {emp.department}
                      </div>
                    </div>
                  </div>

                  {rev ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {Number(rev.average_score ?? 0).toFixed(1)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 shrink-0">
                      <Clock className="w-3 h-3" />
                      Pending
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Review Editor + AI Feedback Coach */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shadow-sm">
                {selectedEmployee.avatarInitials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{selectedEmployee.name}</h2>
                  {existingForSelected && (
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Reviewed
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedEmployee.role} · {selectedEmployee.department} ·{' '}
                  {formatMonthLabel(selectedMonth)}
                </p>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-right">
              <div className="text-[10px] uppercase tracking-wider text-sky-700 font-bold">
                Composite Avg
              </div>
              <div className="text-xl font-extrabold text-sky-700">{currentAvg} / 5</div>
            </div>
          </div>

          <form onSubmit={handleSubmitReview} className="space-y-4 mt-5">
            <ScoreSelector
              label="Output Quality"
              description="Accuracy, thoroughness, and delivery reliability"
              value={outputQuality}
              onChange={setOutputQuality}
            />
            <ScoreSelector
              label="Attendance"
              description="Punctuality, shift handovers, and availability"
              value={attendance}
              onChange={setAttendance}
            />
            <ScoreSelector
              label="Teamwork"
              description="Cross-team collaboration, communication, and support"
              value={teamwork}
              onChange={setTeamwork}
            />

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="review-comment" className="text-sm font-semibold text-slate-800">
                  Written Feedback
                </label>
                <button
                  type="button"
                  onClick={handleRunAICoach}
                  disabled={coachLoading}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {coachLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  AI Feedback Coach
                </button>
              </div>
              <textarea
                id="review-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={`Write specific observations for ${selectedEmployee.name} (or write quick bullet notes and click "AI Feedback Coach" to polish)...`}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            {/* AI Feedback Coach Panel */}
            {coachResult && (
              <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50/80 to-indigo-50/40 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-violet-950">
                    {coachResult.alignmentStatus === 'aligned' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                    )}
                    <span>
                      Score–Feedback Check:{' '}
                      {coachResult.alignmentStatus === 'aligned'
                        ? 'Aligned'
                        : coachResult.alignmentStatus === 'needs_specificity'
                        ? 'Needs Specificity'
                        : 'Score Mismatch'}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-violet-200 text-violet-700">
                    {coachResult.source === 'gemini' ? 'Gemini AI' : 'Smart Fallback'}
                  </span>
                </div>

                <p className="text-xs text-slate-700">{coachResult.alignmentNote}</p>

                <div className="bg-white rounded-xl border border-violet-100 p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-violet-700">
                      Suggested Constructive Draft
                    </span>
                    <button
                      type="button"
                      onClick={() => setComment(coachResult.polishedComment)}
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors cursor-pointer"
                    >
                      <Wand2 className="w-3 h-3" />
                      Apply Draft
                    </button>
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {coachResult.polishedComment}
                  </p>
                </div>

                {coachResult.actionItems.length > 0 && (
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-600 mb-1">
                      Suggested 30-Day Action Items
                    </div>
                    <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                      {coachResult.actionItems.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {saveMessage && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                {saveMessage}
              </div>
            )}

            <div className="flex items-center justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold px-5 py-2.5 text-sm shadow-md shadow-sky-500/20 transition-all cursor-pointer disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {existingForSelected ? 'Update Monthly Review' : 'Submit Monthly Review'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
