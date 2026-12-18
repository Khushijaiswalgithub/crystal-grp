-- Crystal People (Lite) — Supabase Schema & Seed Data
-- Run this in your Supabase SQL Editor

create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null,
  employee_name text not null,
  employee_role text not null default '',
  manager_name text not null default 'Rohan Mehta',
  review_month text not null, -- Format: YYYY-MM (e.g. '2026-12')
  output_quality integer not null check (output_quality between 1 and 5),
  attendance integer not null check (attendance between 1 and 5),
  teamwork integer not null check (teamwork between 1 and 5),
  average_score numeric(3,2) generated always as (
    round(((output_quality + attendance + teamwork)::numeric / 3.0), 2)
  ) stored,
  comment text not null,
  created_at timestamptz not null default now(),
  constraint reviews_employee_month_unique unique (employee_id, review_month)
);

create index if not exists idx_reviews_employee_month
  on public.reviews (employee_id, review_month desc);

create index if not exists idx_reviews_created_at
  on public.reviews (created_at desc);

-- Enable Row Level Security with permissive prototype policy
-- (In production, restrict via Supabase Auth JWT claims)
alter table public.reviews enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.reviews to anon, authenticated;

drop policy if exists "Allow prototype full access" on public.reviews;
create policy "Allow prototype full access"
  on public.reviews
  for all
  using (true)
  with check (true);

-- Seed sample monthly reviews for Crystal Group team members
insert into public.reviews (
  employee_id, employee_name, employee_role, manager_name, review_month,
  output_quality, attendance, teamwork, comment, created_at
)
values
  ('emp-01', 'Aarav Sharma', 'Cold Chain Engineer', 'Rohan Mehta', '2026-09', 4, 5, 4, 'Completed thermal telemetry calibration ahead of schedule. Reliable attendance across all shift handovers.', '2026-09-28T10:00:00Z'),
  ('emp-01', 'Aarav Sharma', 'Cold Chain Engineer', 'Rohan Mehta', '2026-10', 4, 4, 5, 'Stepped up to mentor two junior technicians during the Pune hub audit. Great collaborative energy.', '2026-10-29T10:00:00Z'),
  ('emp-01', 'Aarav Sharma', 'Cold Chain Engineer', 'Rohan Mehta', '2026-11', 5, 5, 5, 'Delivered zero-deviation cold storage monitoring rollout across 4 warehouses. Standout month.', '2026-11-28T10:00:00Z'),
  ('emp-02', 'Priya Nair', 'Quality Assurance Lead', 'Rohan Mehta', '2026-09', 5, 4, 4, 'Caught two critical packaging seal defects before dispatch. Strong ownership of QA checklists.', '2026-09-28T11:00:00Z'),
  ('emp-02', 'Priya Nair', 'Quality Assurance Lead', 'Rohan Mehta', '2026-10', 4, 3, 4, 'Quality standards remained high, though two late check-ins impacted morning standup handoffs.', '2026-10-29T11:00:00Z'),
  ('emp-02', 'Priya Nair', 'Quality Assurance Lead', 'Rohan Mehta', '2026-11', 5, 5, 5, 'Zero missed standups this month and led the ISO compliance dry run smoothly.', '2026-11-28T11:00:00Z'),
  ('emp-03', 'Vikram Patel', 'Fleet Coordinator', 'Rohan Mehta', '2026-10', 3, 4, 3, 'Route scheduling was mostly solid, but dispatch logs had missing temperature sign-offs twice.', '2026-10-29T12:00:00Z'),
  ('emp-03', 'Vikram Patel', 'Fleet Coordinator', 'Rohan Mehta', '2026-11', 4, 5, 4, 'Improved dispatch log accuracy to 100% and coordinated well with night-shift drivers.', '2026-11-28T12:00:00Z'),
  ('emp-04', 'Sneha Kulkarni', 'Operations Analyst', 'Rohan Mehta', '2026-10', 5, 5, 4, 'Built the weekly spoilage variance sheet that cut review prep time in half.', '2026-10-29T13:00:00Z'),
  ('emp-04', 'Sneha Kulkarni', 'Operations Analyst', 'Rohan Mehta', '2026-11', 5, 5, 5, 'Presented actionable lane-efficiency insights to leadership and helped Ops teams adopt them.', '2026-11-28T13:00:00Z'),
  ('emp-05', 'Kabir Verma', 'Warehouse Supervisor', 'Rohan Mehta', '2026-11', 3, 4, 3, 'Handled peak festive volume well, though cross-team communication during shift changes needs tighter structure.', '2026-11-28T14:00:00Z')
on conflict (employee_id, review_month) do nothing;
