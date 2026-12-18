import { NextRequest, NextResponse } from 'next/server';
import {
  AICoachResult,
  AIGrowthSummaryResult,
  AITeamPulseResult,
  PerformanceReview,
} from '@/lib/types';

const envModel = process.env.GEMINI_MODEL;
const GEMINI_MODEL =
  !envModel || envModel === 'gemini-2.5-flash' ? 'gemini-3.5-flash-lite' : envModel;

async function callGeminiJSON<T>(prompt: string): Promise<T | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your-gemini-api-key') {
    return null;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error('Gemini API error:', response.status, errText);
    return null;
  }

  const payload = await response.json();
  const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return null;

  try {
    return JSON.parse(rawText) as T;
  } catch {
    return null;
  }
}

function buildFallbackCoach(params: {
  employeeName: string;
  scores: { output_quality: number; attendance: number; teamwork: number };
  draftComment: string;
}): AICoachResult {
  const { employeeName, scores, draftComment } = params;
  const dims = [
    { key: 'Output Quality', val: scores.output_quality },
    { key: 'Attendance', val: scores.attendance },
    { key: 'Teamwork', val: scores.teamwork },
  ].sort((a, b) => a.val - b.val);

  const lowest = dims[0];
  const highest = dims[2];
  const avg = (scores.output_quality + scores.attendance + scores.teamwork) / 3;
  const trimmed = draftComment.trim();

  let alignmentStatus: AICoachResult['alignmentStatus'] = 'aligned';
  let alignmentNote = 'Scores and written feedback are well aligned and specific.';

  if (trimmed.length < 30) {
    alignmentStatus = 'needs_specificity';
    alignmentNote = `Your note is brief (${trimmed.length} chars). Adding one concrete example tied to ${lowest.key} (${lowest.val}/5) will make it more actionable for ${employeeName}.`;
  } else if (avg <= 3 && !/improv|focus|miss|late|need|gap|delay|better/i.test(trimmed)) {
    alignmentStatus = 'score_mismatch';
    alignmentNote = `Average score is ${avg.toFixed(1)}/5, but the comment doesn't clearly mention what needs improvement in ${lowest.key}.`;
  }

  const polishedComment = trimmed
    ? `${trimmed.replace(/\.$/, '')}. Strongest area this month was ${highest.key} (${highest.val}/5); next month's key focus is elevating ${lowest.key} (${lowest.val}/5) with clear weekly checkpoints.`
    : `${employeeName} demonstrated solid ${highest.key.toLowerCase()} (${highest.val}/5) this month. To build momentum next month, let's focus on strengthening ${lowest.key.toLowerCase()} (${lowest.val}/5) through clearer daily handoffs.`;

  return {
    alignmentStatus,
    alignmentNote,
    polishedComment,
    actionItems: [
      `Set a measurable weekly target for ${lowest.key} and review it in Friday check-ins.`,
      `Pair with a peer lead to share best practices from ${highest.key}.`,
    ],
    source: 'smart-fallback',
  };
}

function buildFallbackGrowthSummary(params: {
  employeeName: string;
  reviews: PerformanceReview[];
}): AIGrowthSummaryResult {
  const { employeeName, reviews } = params;
  const sorted = [...reviews].sort((a, b) => a.review_month.localeCompare(b.review_month));
  const first = sorted[0];
  const latest = sorted[sorted.length - 1];

  const firstAvg = (first.output_quality + first.attendance + first.teamwork) / 3;
  const latestAvg = (latest.output_quality + latest.attendance + latest.teamwork) / 3;

  let trajectory: AIGrowthSummaryResult['trajectory'] = 'steady';
  if (sorted.length > 1 && latestAvg - firstAvg >= 0.3) trajectory = 'improving';
  else if (latestAvg < 3.3) trajectory = 'needs_attention';

  const avgDims = [
    {
      name: 'Output Quality',
      avg: sorted.reduce((s, r) => s + r.output_quality, 0) / sorted.length,
    },
    {
      name: 'Attendance',
      avg: sorted.reduce((s, r) => s + r.attendance, 0) / sorted.length,
    },
    {
      name: 'Teamwork',
      avg: sorted.reduce((s, r) => s + r.teamwork, 0) / sorted.length,
    },
  ].sort((a, b) => b.avg - a.avg);

  const top = avgDims[0];
  const focus = avgDims[2];

  return {
    trajectory,
    headline:
      trajectory === 'improving'
        ? `${employeeName} is trending upward across recent monthly check-ins (latest avg ${latestAvg.toFixed(1)}/5).`
        : `${employeeName} has maintained a ${latestAvg.toFixed(1)}/5 average across ${sorted.length} check-in(s).`,
    topStrength: `${top.name} (${top.avg.toFixed(1)}/5 average across recorded months)`,
    focusArea: `${focus.name} (${focus.avg.toFixed(1)}/5 average — highest opportunity for growth)`,
    nextMonthTips: [
      `Keep anchoring your work on ${top.name}, where manager feedback has been consistently positive.`,
      `Pick one concrete habit to raise ${focus.name} by +0.5 points in the upcoming cycle.`,
    ],
    source: 'smart-fallback',
  };
}

function buildFallbackTeamPulse(params: {
  month: string;
  reviews: PerformanceReview[];
}): AITeamPulseResult {
  const { month, reviews } = params;
  if (reviews.length === 0) {
    return {
      summary: `No reviews logged yet for ${month}. Submit your first check-in to generate a team pulse.`,
      highlights: [],
      coachingPriorities: [],
      source: 'smart-fallback',
    };
  }

  const avgOut = reviews.reduce((s, r) => s + r.output_quality, 0) / reviews.length;
  const avgAtt = reviews.reduce((s, r) => s + r.attendance, 0) / reviews.length;
  const avgTeam = reviews.reduce((s, r) => s + r.teamwork, 0) / reviews.length;

  const topPerformers = reviews
    .filter((r) => (r.output_quality + r.attendance + r.teamwork) / 3 >= 4.5)
    .map((r) => r.employee_name);

  const needsSupport = reviews
    .filter((r) => (r.output_quality + r.attendance + r.teamwork) / 3 < 3.6)
    .map((r) => r.employee_name);

  return {
    summary: `Across ${reviews.length} reviewed team members in ${month}, team averages are Output Quality ${avgOut.toFixed(1)}, Attendance ${avgAtt.toFixed(1)}, and Teamwork ${avgTeam.toFixed(1)}.`,
    highlights:
      topPerformers.length > 0
        ? [`Top performers to recognize: ${topPerformers.join(', ')}.`]
        : ['Consistent baseline performance across reviewed team members.'],
    coachingPriorities:
      needsSupport.length > 0
        ? [`Schedule 1:1 follow-up coaching with: ${needsSupport.join(', ')}.`]
        : ['No critical score dips flagged this month; focus on stretch goals.'],
    source: 'smart-fallback',
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const mode = body?.mode as string;

    if (mode === 'coach') {
      const { employeeName, employeeRole, scores, draftComment } = body;
      const prompt = `You are an expert HR & engineering performance coach for Crystal Group (a cold-chain logistics & engineering company).
A manager is writing a monthly check-in for ${employeeName} (${employeeRole}).
Scores (1-5):
- Output Quality: ${scores.output_quality}
- Attendance: ${scores.attendance}
- Teamwork: ${scores.teamwork}
Manager's draft comment: "${draftComment || '(empty)'}"

Return strict JSON matching this schema:
{
  "alignmentStatus": "aligned" | "needs_specificity" | "score_mismatch",
  "alignmentNote": "1 concise sentence checking whether the comment matches the numeric scores and is specific/constructive.",
  "polishedComment": "A constructive, specific, 2-3 sentence manager comment preserving the manager's facts and tone, ready to submit.",
  "actionItems": ["2 concise, practical 30-day action items tied to the lowest-scoring dimension"]
}`;

      const gemini = await callGeminiJSON<Omit<AICoachResult, 'source'>>(prompt);
      if (gemini) {
        return NextResponse.json({ ...gemini, source: 'gemini' } satisfies AICoachResult);
      }
      return NextResponse.json(buildFallbackCoach({ employeeName, scores, draftComment }));
    }

    if (mode === 'growth_summary') {
      const { employeeName, employeeRole, reviews } = body as {
        employeeName: string;
        employeeRole: string;
        reviews: PerformanceReview[];
      };

      if (!reviews || reviews.length === 0) {
        return NextResponse.json({ error: 'No reviews provided' }, { status: 400 });
      }

      const historyText = reviews
        .map(
          (r) =>
            `Month ${r.review_month}: Output=${r.output_quality}/5, Attendance=${r.attendance}/5, Teamwork=${r.teamwork}/5. Manager comment: "${r.comment}"`
        )
        .join('\n');

      const prompt = `You are a supportive career coach summarizing monthly performance check-ins for ${employeeName} (${employeeRole}) at Crystal Group.
History:
${historyText}

Return strict JSON matching this schema:
{
  "trajectory": "improving" | "steady" | "needs_attention",
  "headline": "1 clear, encouraging sentence summarizing their score trajectory.",
  "topStrength": "1 short phrase naming their strongest consistent dimension and why.",
  "focusArea": "1 short phrase naming the biggest opportunity for next month.",
  "nextMonthTips": ["2 specific, practical tips for next month based on manager comments"]
}`;

      const gemini = await callGeminiJSON<Omit<AIGrowthSummaryResult, 'source'>>(prompt);
      if (gemini) {
        return NextResponse.json({ ...gemini, source: 'gemini' } satisfies AIGrowthSummaryResult);
      }
      return NextResponse.json(buildFallbackGrowthSummary({ employeeName, reviews }));
    }

    if (mode === 'team_pulse') {
      const { month, reviews } = body as { month: string; reviews: PerformanceReview[] };
      const summaryLines = (reviews || [])
        .map(
          (r) =>
            `${r.employee_name} (${r.employee_role}): Output=${r.output_quality}, Attendance=${r.attendance}, Teamwork=${r.teamwork} | "${r.comment}"`
        )
        .join('\n');

      const prompt = `You are an operations & people analytics advisor at Crystal Group.
Summarize the team's performance reviews for ${month}:
${summaryLines || 'No reviews yet.'}

Return strict JSON matching this schema:
{
  "summary": "2-sentence executive summary of team performance this month.",
  "highlights": ["1-2 specific strengths or people to recognize"],
  "coachingPriorities": ["1-2 concrete coaching priorities for the manager"]
}`;

      const gemini = await callGeminiJSON<Omit<AITeamPulseResult, 'source'>>(prompt);
      if (gemini) {
        return NextResponse.json({ ...gemini, source: 'gemini' } satisfies AITeamPulseResult);
      }
      return NextResponse.json(buildFallbackTeamPulse({ month, reviews: reviews || [] }));
    }

    return NextResponse.json({ error: 'Invalid AI mode' }, { status: 400 });
  } catch (err) {
    console.error('AI route error:', err);
    return NextResponse.json({ error: 'Failed to process AI request' }, { status: 500 });
  }
}
