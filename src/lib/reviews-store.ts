import { SEED_REVIEWS } from './employees';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';
import { PerformanceReview, ReviewInput } from './types';

const LOCAL_STORAGE_KEY = 'crystal_people_reviews_v1';

function computeAvg(r: Pick<PerformanceReview, 'output_quality' | 'attendance' | 'teamwork'>): number {
  return Number(((r.output_quality + r.attendance + r.teamwork) / 3).toFixed(2));
}

function readLocalReviews(): PerformanceReview[] {
  if (typeof window === 'undefined') return SEED_REVIEWS;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(SEED_REVIEWS));
      return SEED_REVIEWS;
    }
    const parsed = JSON.parse(raw) as PerformanceReview[];
    return Array.isArray(parsed) ? parsed : SEED_REVIEWS;
  } catch {
    return SEED_REVIEWS;
  }
}

function writeLocalReviews(reviews: PerformanceReview[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export async function fetchAllReviews(): Promise<{
  reviews: PerformanceReview[];
  storageMode: 'supabase' | 'local-demo';
}> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .order('review_month', { ascending: false })
      .order('created_at', { ascending: false });

    if (!error && data) {
      const normalized = (data as PerformanceReview[]).map((row) => ({
        ...row,
        average_score: row.average_score ?? computeAvg(row),
      }));
      return { reviews: normalized, storageMode: 'supabase' };
    }
  }

  const local = readLocalReviews().sort((a, b) =>
    b.review_month.localeCompare(a.review_month) || b.created_at.localeCompare(a.created_at)
  );
  return { reviews: local, storageMode: isSupabaseConfigured ? 'local-demo' : 'local-demo' };
}

export async function fetchEmployeeReviews(employeeId: string): Promise<{
  reviews: PerformanceReview[];
  storageMode: 'supabase' | 'local-demo';
}> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('employee_id', employeeId)
      .order('review_month', { ascending: false });

    if (!error && data) {
      const normalized = (data as PerformanceReview[]).map((row) => ({
        ...row,
        average_score: row.average_score ?? computeAvg(row),
      }));
      return { reviews: normalized, storageMode: 'supabase' };
    }
  }

  const local = readLocalReviews()
    .filter((r) => r.employee_id === employeeId)
    .sort((a, b) => b.review_month.localeCompare(a.review_month));
  return { reviews: local, storageMode: 'local-demo' };
}

export async function saveMonthlyReview(input: ReviewInput): Promise<{
  review: PerformanceReview;
  storageMode: 'supabase' | 'local-demo';
}> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('reviews')
      .upsert(
        {
          employee_id: input.employee_id,
          employee_name: input.employee_name,
          employee_role: input.employee_role,
          manager_name: input.manager_name,
          review_month: input.review_month,
          output_quality: input.output_quality,
          attendance: input.attendance,
          teamwork: input.teamwork,
          comment: input.comment.trim(),
        },
        { onConflict: 'employee_id,review_month' }
      )
      .select()
      .single();

    if (!error && data) {
      const saved = data as PerformanceReview;
      return {
        review: { ...saved, average_score: saved.average_score ?? computeAvg(saved) },
        storageMode: 'supabase',
      };
    }
  }

  const existing = readLocalReviews();
  const newRecord: PerformanceReview = {
    id: `local-${Date.now()}`,
    ...input,
    comment: input.comment.trim(),
    average_score: computeAvg(input),
    created_at: new Date().toISOString(),
  };

  const idx = existing.findIndex(
    (r) => r.employee_id === input.employee_id && r.review_month === input.review_month
  );
  if (idx >= 0) {
    existing[idx] = { ...newRecord, id: existing[idx].id };
  } else {
    existing.unshift(newRecord);
  }
  writeLocalReviews(existing);
  return { review: newRecord, storageMode: 'local-demo' };
}
