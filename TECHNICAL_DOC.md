# Crystal People (Lite) — One-Page Technical Document

## 1. Architecture Overview
**Crystal People (Lite)** is a full-stack Next.js (App Router, TypeScript) application backed by **Supabase (PostgreSQL)** and **Google Gemini (`gemini-3.5-flash-lite`)** via a server-side API route.

- **Frontend (`src/app/page.tsx`, `src/components/`)**: Role-switched interface supporting the **Manager Console** (20-employee roster, 1–5 dimension scoring, AI Feedback Coach, AI Team Pulse) and the **Employee Timeline** (personal KPI cards, chronological monthly check-ins, AI Growth Summary).
- **Data Layer (`src/lib/reviews-store.ts`, `supabase/schema.sql`)**: Single-table PostgreSQL design (`public.reviews`) storing one row per employee per review month (`unique(employee_id, review_month)`), with a generated `average_score` column and `created_at` timestamp. When Supabase credentials are absent, the app falls back to `localStorage` seeded with sample reviews so the prototype remains testable offline.
- **AI Layer (`src/app/api/ai/route.ts`)**: Server-side Next.js Route Handler calling the Gemini REST API with `responseMimeType: "application/json"` for deterministic structured outputs. Keeping AI calls server-side protects `GEMINI_API_KEY` from client exposure and includes a deterministic heuristic fallback if the key is missing or rate-limited.

## 2. Database Schema (`public.reviews`)
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key (`gen_random_uuid()`) |
| `employee_id` | `text` | Team member ID (`emp-01` .. `emp-20`) |
| `employee_name` / `employee_role` | `text` | Denormalized for fast timeline rendering |
| `manager_name` | `text` | Reviewer name |
| `review_month` | `text` | `YYYY-MM` cycle key (unique with `employee_id`) |
| `output_quality`, `attendance`, `teamwork` | `integer` | Constrained `1..5` |
| `average_score` | `numeric(3,2)` | PostgreSQL generated column |
| `comment` | `text` | Written manager feedback |
| `created_at` | `timestamptz` | Auto-populated submission timestamp |

---

## 3. Short Note: Why We Used AI This Way & Future Improvements

### Why did we use AI the way we did?
In small operational teams (20 employees), performance check-ins usually fail in two predictable places:
1. **Managers write rushed, vague, or score-misaligned comments** (e.g., giving a `2/5` in Output Quality but writing `"doing okay"`), which leaves employees confused and unmotivated.
2. **Employees see isolated monthly numbers** without a clear narrative of whether they are improving or what single habit to prioritize next month.

Instead of adding decorative chatbots or auto-generating fake reviews, we placed AI directly at those two friction points:
- **AI Feedback Coach (Manager)**: Audits score-to-comment alignment, turns rough bullet notes into specific, constructive feedback while preserving the manager's facts, and suggests 2 concrete 30-day action items.
- **AI Growth Summary (Employee) & AI Team Pulse (Manager)**: Synthesizes multi-month history into an actionable trajectory, top strength, and next-month focus.

### What would we improve with more time?
1. **Real Authentication & RBAC**: Replace hardcoded role switching with Supabase Auth (magic links / Google SSO) and strict Row Level Security policies so employees can only read their own rows.
2. **Audit Trail & Employee Acknowledgment**: Allow employees to acknowledge reviews, add self-reflections, and track completion of the 30-day AI-suggested action items in the following month's check-in.
3. **Automated Reminders & Exports**: Add monthly Slack/email nudges for pending check-ins and CSV/PDF export for quarterly HR calibration.
