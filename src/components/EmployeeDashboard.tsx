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

function DimensionBar({ label, score }: { label: string; score: number }) {
  const pct = (score / 5) * 100;
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-slate-600 font-medium">{label}</span>
        <span className="font-semibold text-slate-900">{score} / 5</span>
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
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">My Performance Timeline</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {user.name} · {user.title} {user.department ? `(${user.department})` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateGrowthSummary}
          disabled={aiLoading || myReviews.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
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
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-medium text-slate-500">Overall Average</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.overall} / 5</div>
            <div className="text-xs text-slate-400 mt-0.5">{myReviews.length} monthly check-ins</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-medium text-slate-500">Output Quality</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{stats.output} / 5</div>
            <div className="text-xs text-slate-400 mt-0.5">Historical avg</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-medium text-slate-500">Attendance</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{stats.attendance} / 5</div>
            <div className="text-xs text-slate-400 mt-0.5">Historical avg</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-medium text-slate-500">Teamwork</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{stats.teamwork} / 5</div>
            <div className="text-xs text-slate-400 mt-0.5">Historical avg</div>
          </div>
        </div>
      )}

      {/* AI Growth Summary */}
      {growthSummary && (
        <div className="bg-gradient-to-r from-emerald-50 via-teal-50/60 to-white rounded-2xl border border-emerald-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-900 font-semibold text-sm">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              AI Growth & Trend Synthesis
            </div>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white border border-emerald-200 text-emerald-700">
              {growthSummary.source === 'gemini' ? 'Gemini AI' : 'Smart Fallback'}
            </span>
          </div>

          <p className="text-sm font-medium text-slate-800">{growthSummary.headline}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="bg-white rounded-xl border border-emerald-100 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 mb-1">
                <Award className="w-3.5 h-3.5" />
                Top Strength
              </div>
              <p className="text-xs text-slate-700">{growthSummary.topStrength}</p>
            </div>

            <div className="bg-white rounded-xl border border-amber-100 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 mb-1">
                <Target className="w-3.5 h-3.5" />
                Next Focus Area
              </div>
              <p className="text-xs text-slate-700">{growthSummary.focusArea}</p>
            </div>
          </div>

          {growthSummary.nextMonthTips.length > 0 && (
            <div className="pt-1">
              <div className="text-xs font-semibold text-slate-700 mb-1">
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
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-slate-800">No monthly check-ins yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Once your manager submits a monthly review for {user.name}, it will appear here in your
            personal timeline.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 border-l-2 border-slate-200 space-y-6 ml-2">
          {myReviews.map((rev) => {
            const avg = Number(
              rev.average_score ??
                (rev.output_quality + rev.attendance + rev.teamwork) / 3
            ).toFixed(2);

            return (
              <div key={rev.id} className="relative">
                <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 border-4 border-slate-50 absolute -left-[33px] top-5" />

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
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

                    <div className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold">
                      {avg} / 5.0
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-4">
                    <DimensionBar label="Output Quality" score={rev.output_quality} />
                    <DimensionBar label="Attendance" score={rev.attendance} />
                    <DimensionBar label="Teamwork" score={rev.teamwork} />
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1">
                      <MessageSquareText className="w-3.5 h-3.5" />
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
