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

function formatMonthLabel(ym: string): string {
  const [year, month] = ym.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function ManagerDashboard({ user, reviews, onReviewSaved }: ManagerDashboardProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee>(TEAM_EMPLOYEES[0]);
  const [searchQuery, setSearchQuery] = useState('');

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
    if (!q) return TEAM_EMPLOYEES;
    return TEAM_EMPLOYEES.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q)
    );
  }, [searchQuery]);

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
  const existingForSelected = monthReviewsMap.get(selectedEmployee.id);
  const currentAvg = ((outputQuality + attendance + teamwork) / 3).toFixed(2);

  return (
    <div className="space-y-6">
      {/* Top Bar: Month & Progress + AI Team Pulse Trigger */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Manager Check-In Console</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {reviewedCount} of {TEAM_EMPLOYEES.length} team members reviewed for{' '}
            <span className="font-semibold text-slate-800">{formatMonthLabel(selectedMonth)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="review-month" className="text-xs font-medium text-slate-500">
              Review Cycle
            </label>
            <select
              id="review-month"
              value={selectedMonth}
              onChange={(e) => handleMonthChange(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {AVAILABLE_MONTHS.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleRunTeamPulse}
            disabled={pulseLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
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

      {/* AI Team Pulse Output */}
      {pulseResult && (
        <div className="bg-gradient-to-r from-indigo-50 via-sky-50 to-white rounded-2xl border border-indigo-200 p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-indigo-900 font-semibold text-sm">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              AI Team Pulse · {formatMonthLabel(selectedMonth)}
            </div>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white border border-indigo-200 text-indigo-700">
              {pulseResult.source === 'gemini' ? 'Gemini AI' : 'Smart Heuristic Fallback'}
            </span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{pulseResult.summary}</p>
          {(pulseResult.highlights.length > 0 || pulseResult.coachingPriorities.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 pt-3 border-t border-indigo-100">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700 mb-1">
                  Highlights
                </div>
                <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                  {pulseResult.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-amber-700 mb-1">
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
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-800">
              Team Roster ({TEAM_EMPLOYEES.length})
            </h2>
            <span className="text-xs text-slate-500">Select to review</span>
          </div>

          <div className="relative mb-3">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name, role, or department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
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
                      ? 'bg-sky-50 border-sky-300 shadow-xs'
                      : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected
                          ? 'bg-sky-600 text-white'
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
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {Number(rev.average_score ?? 0).toFixed(1)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-slate-100 text-slate-500 shrink-0">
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
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{selectedEmployee.name}</h2>
                {existingForSelected && (
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Updating existing review
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedEmployee.role} · {selectedEmployee.department} ·{' '}
                {formatMonthLabel(selectedMonth)}
              </p>
            </div>

            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">
                Composite Avg
              </div>
              <div className="text-2xl font-bold text-sky-600">{currentAvg} / 5</div>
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
              <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-violet-900">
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
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white border border-violet-200 text-violet-700">
                    {coachResult.source === 'gemini' ? 'Gemini AI' : 'Smart Fallback'}
                  </span>
                </div>

                <p className="text-xs text-slate-700">{coachResult.alignmentNote}</p>

                <div className="bg-white rounded-lg border border-violet-100 p-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-violet-700">
                      Suggested Constructive Draft
                    </span>
                    <button
                      type="button"
                      onClick={() => setComment(coachResult.polishedComment)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-900 cursor-pointer"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      Use this draft
                    </button>
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {coachResult.polishedComment}
                  </p>
                </div>

                {coachResult.actionItems.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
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
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                {saveMessage}
              </div>
            )}

            <div className="flex items-center justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold px-5 py-2.5 text-sm transition-colors cursor-pointer disabled:opacity-60"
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
