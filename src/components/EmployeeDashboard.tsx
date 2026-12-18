'use client';

import { useMemo, useState } from 'react';
import {
  Sparkles,
  TrendingUp,
  Calendar,
  Award,
  Target,
  MessageSquareText,
  Loader2,
  BarChart2,
} from 'lucide-react';
import { AIGrowthSummaryResult, PerformanceReview, SessionUser } from '@/lib/types';

interface EmployeeDashboardProps {
  user: SessionUser;
  reviews: PerformanceReview[];
}

function formatMonthLabel(ym: string): string {
  const [year, month] = ym.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function formatShortMonth(ym: string): string {
  const [year, month] = ym.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

function DimensionBar({ label, score }: { label: string; score: number }) {
  const pct = (score / 5) * 100;
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-slate-600 font-medium">{label}</span>
        <span className="font-bold text-slate-900">{score} / 5</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            score >= 4 ? 'bg-emerald-500' : score === 3 ? 'bg-sky-500' : 'bg-amber-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function EmployeeDashboard({ user, reviews }: EmployeeDashboardProps) {
  const [aiLoading, setAiLoading] = useState(false);
  const [growthSummary, setGrowthSummary] = useState<AIGrowthSummaryResult | null>(null);

  const myReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.employee_id === user.id)
        .sort((a, b) => b.review_month.localeCompare(a.review_month)),
    [reviews, user.id]
  );

  const chronologicalReviews = useMemo(
    () => [...myReviews].sort((a, b) => a.review_month.localeCompare(b.review_month)),
    [myReviews]
  );

  const stats = useMemo(() => {
    if (myReviews.length === 0) return null;
    const avg = (fn: (r: PerformanceReview) => number) =>
      (myReviews.reduce((acc, r) => acc + fn(r), 0) / myReviews.length).toFixed(1);

    return {
      overall: avg((r) => (r.output_quality + r.attendance + r.teamwork) / 3),
      output: avg((r) => r.output_quality),
      attendance: avg((r) => r.attendance),
      teamwork: avg((r) => r.teamwork),
    };
  }, [myReviews]);

  const handleGenerateGrowthSummary = async () => {
    if (myReviews.length === 0) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'growth_summary',
          employeeName: user.name,
          employeeRole: user.title,
          reviews: myReviews,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as AIGrowthSummaryResult;
        setGrowthSummary(data);
      }
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-6 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-1">
            Employee Performance Timeline
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{user.name}</h1>
          <p className="text-sm text-slate-300 mt-0.5">
            {user.title} {user.department ? `· ${user.department}` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateGrowthSummary}
          disabled={aiLoading || myReviews.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white px-4 py-2.5 text-sm font-semibold shadow-md shadow-emerald-500/25 transition-all cursor-pointer disabled:opacity-50"
        >
          {aiLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          Generate AI Growth Summary
        </button>
      </div>

      {/* KPI Strip */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-white p-4 shadow-sm">
            <div className="text-xs font-semibold text-emerald-700">Overall Average</div>
            <div className="text-3xl font-extrabold text-emerald-700 mt-1">{stats.overall}</div>
            <div className="text-xs text-slate-500 mt-0.5">{myReviews.length} monthly check-ins</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">Output Quality</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">{stats.output}</div>
            <div className="text-xs text-slate-400 mt-0.5">Out of 5.0</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">Attendance</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">{stats.attendance}</div>
            <div className="text-xs text-slate-400 mt-0.5">Out of 5.0</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">Teamwork</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">{stats.teamwork}</div>
            <div className="text-xs text-slate-400 mt-0.5">Out of 5.0</div>
          </div>
        </div>
      )}

      {/* Monthly Score Trend Visual */}
      {chronologicalReviews.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-4">
            <BarChart2 className="w-4 h-4 text-emerald-600" />
            Monthly Score Progression
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 items-end">
            {chronologicalReviews.map((rev) => {
              const avg = Number(
                rev.average_score ??
                  (rev.output_quality + rev.attendance + rev.teamwork) / 3
              );
              const heightPct = Math.max(20, Math.round((avg / 5) * 100));
              return (
                <div key={rev.id} className="flex flex-col items-center">
                  <div className="text-xs font-bold text-slate-800 mb-1.5">{avg.toFixed(1)}</div>
                  <div className="w-full h-24 rounded-xl bg-slate-100 flex items-end p-1">
                    <div
                      className="w-full rounded-lg bg-gradient-to-t from-emerald-600 to-teal-400 transition-all"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 mt-1.5">
                    {formatShortMonth(rev.review_month)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI Growth Summary */}
      {growthSummary && (
        <div className="bg-gradient-to-r from-emerald-50 via-teal-50/70 to-white rounded-2xl border border-emerald-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              AI Growth & Trend Synthesis
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-emerald-200 text-emerald-700">
              {growthSummary.source === 'gemini' ? 'Gemini AI' : 'Smart Fallback'}
            </span>
          </div>

          <p className="text-sm font-medium text-slate-800">{growthSummary.headline}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="bg-white rounded-xl border border-emerald-100 p-3.5 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mb-1">
                <Award className="w-3.5 h-3.5" />
                Top Strength
              </div>
              <p className="text-xs text-slate-700">{growthSummary.topStrength}</p>
            </div>

            <div className="bg-white rounded-xl border border-amber-100 p-3.5 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 mb-1">
                <Target className="w-3.5 h-3.5" />
                Next Focus Area
              </div>
              <p className="text-xs text-slate-700">{growthSummary.focusArea}</p>
            </div>
          </div>

          {growthSummary.nextMonthTips.length > 0 && (
            <div className="pt-1">
              <div className="text-xs font-bold text-slate-700 mb-1">
                Practical Tips for Next Month
              </div>
              <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                {growthSummary.nextMonthTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Timeline */}
      {myReviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
          <Calendar className="w-9 h-9 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-800">No monthly check-ins yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Once your manager submits a monthly review for {user.name}, it will appear here in your
            personal timeline.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 border-l-2 border-emerald-200 space-y-6 ml-2">
          {myReviews.map((rev) => {
            const avg = Number(
              rev.average_score ??
                (rev.output_quality + rev.attendance + rev.teamwork) / 3
            ).toFixed(2);

            return (
              <div key={rev.id} className="relative">
                <span className="w-4 h-4 rounded-full bg-emerald-600 border-4 border-slate-50 absolute -left-[34px] top-5 shadow-xs" />

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="text-base font-bold text-slate-900">
                        {formatMonthLabel(rev.review_month)}
                      </div>
                      <div className="text-xs text-slate-500">
                        Reviewed by {rev.manager_name} ·{' '}
                        {new Date(rev.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                    </div>

                    <div className="px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-extrabold">
                      {avg} / 5.0
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-4">
                    <DimensionBar label="Output Quality" score={rev.output_quality} />
                    <DimensionBar label="Attendance" score={rev.attendance} />
                    <DimensionBar label="Teamwork" score={rev.teamwork} />
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1">
                      <MessageSquareText className="w-3.5 h-3.5 text-emerald-600" />
                      Manager Feedback
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">{rev.comment}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
