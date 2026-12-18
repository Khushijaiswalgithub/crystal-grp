export type UserRole = 'manager' | 'employee';

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  avatarInitials: string;
}

export interface SessionUser {
  id: string;
  name: string;
  role: UserRole;
  title: string;
  department?: string;
}

export interface PerformanceReview {
  id: string;
  employee_id: string;
  employee_name: string;
  employee_role: string;
  manager_name: string;
  review_month: string; // 'YYYY-MM'
  output_quality: number; // 1-5
  attendance: number; // 1-5
  teamwork: number; // 1-5
  average_score?: number;
  comment: string;
  created_at: string;
}

export interface ReviewInput {
  employee_id: string;
  employee_name: string;
  employee_role: string;
  manager_name: string;
  review_month: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
}

export interface AICoachResult {
  alignmentStatus: 'aligned' | 'needs_specificity' | 'score_mismatch';
  alignmentNote: string;
  polishedComment: string;
  actionItems: string[];
  source: 'gemini' | 'smart-fallback';
}

export interface AIGrowthSummaryResult {
  trajectory: 'improving' | 'steady' | 'needs_attention';
  headline: string;
  topStrength: string;
  focusArea: string;
  nextMonthTips: string[];
  source: 'gemini' | 'smart-fallback';
}

export interface AITeamPulseResult {
  summary: string;
  highlights: string[];
  coachingPriorities: string[];
  source: 'gemini' | 'smart-fallback';
}
