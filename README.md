# Crystal People (Lite) — Monthly Performance Check-Ins

Internal monthly performance check-in prototype for **Crystal Group** (20-person team), built with **Next.js (App Router + TypeScript)**, **Tailwind CSS**, **Supabase**, and **Google Gemini API (Free Tier)**.

## Features

- **Simple Role-Based Login**: Instant sign-in as Manager (`Rohan Mehta`) or any of the 20 Crystal Group team members.
- **Manager Dashboard**:
  - Team roster of 20 employees with search and per-month completion status (`Reviewed` / `Pending`).
  - Monthly scoring (1–5) across **Output Quality**, **Attendance**, and **Teamwork** + written feedback.
  - **AI Feedback Coach**: Checks alignment between numeric scores and written comments, polishes rough notes into constructive feedback, and suggests 2 concrete 30-day action items.
  - **AI Team Pulse**: Summarizes team-wide performance trends, top performers, and coaching priorities for the selected month.
- **Employee Dashboard**:
  - Personal KPI summary cards (Overall, Output Quality, Attendance, Teamwork).
  - Clean chronological **Timeline View** of monthly scores and manager feedback.
  - **AI Growth Summary**: Synthesizes multi-month trajectory, top strength, focus area, and practical tips for the next cycle.
- **Supabase Persistence + Local Demo Fallback**: Uses `public.reviews` in Supabase when configured, and gracefully falls back to `localStorage` + seed data if environment variables are not yet set.

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Supabase**:
   - Create a free project at [supabase.com](https://supabase.com).
   - Open the **SQL Editor** and run `supabase/schema.sql` (creates the `reviews` table, indexes, RLS policy, and sample seed rows).

3. **Configure Environment Variables**:
   - Copy `.env.example` to `.env.local`:
     ```bash
     cp .env.example .env.local
     ```
   - Fill in:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `GEMINI_API_KEY` (free API key from [Google AI Studio](https://aistudio.google.com/apikey))
- `GEMINI_MODEL` (`gemini-3.5-flash-lite`)

4. **Run locally**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
