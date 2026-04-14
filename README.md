# SkillBridge Student Skill Certification Tracker

SkillBridge is a Supabase-powered student profile and verification platform for tracking:

- Student profiles
- Technical skills and proficiency levels
- Certifications and verification status
- Workshops and training participation
- Badges, analytics, and portfolio readiness

## Features

- Modern responsive dashboard UI (desktop + mobile)
- Role-aware navigation for student/admin/faculty/recruiter workflows
- Smart filters, search, and CSV export in directory view
- Certification upload flow with AI/OCR simulation hooks
- Skill-gap analysis against target job roles
- Portfolio preview and resume export simulation
- Verification queue and notification center

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS + shadcn UI components
- Supabase (Postgres + RLS + relational queries)
- Recharts for analytics
- Sonner for toast notifications

## Prerequisites

- Node.js 18+
- npm
- A Supabase project

## Environment Setup

Create/update `.env.local`:

```env
VITE_SUPABASE_URL=https://ebgcxuhmfkuyyvjgzlhj.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_HeBlMvvd9G5-BXKynGBU7w_wZmVfXqC
```

The app supports fallback to `VITE_SUPABASE_ANON_KEY` if needed.

## Database Setup (Required)

1. Open your Supabase project SQL Editor.
2. Copy and run the SQL from `supabase/schema.sql`.
3. Refresh the app.

This creates the required tables (`students`, `skills`, `certifications`, `workshops`, `badges`) and seeds a demo student.

## Install & Run

```bash
npm install
npm run dev
```

Then open the URL printed by Vite in terminal.

If port `3000` is already used, Vite may auto-switch to another port (e.g. `3001`). Always use the URL shown in terminal.

## Quality Checks

```bash
npm run lint
npm run build
```

## Project Structure

- `src/App.tsx` Main app shell and view orchestration
- `src/lib/supabase.ts` Supabase client configuration
- `supabase/schema.sql` Database schema + seed data
- `components/ui/*` Shared UI primitives

## Notes

- If Supabase data is unavailable, the app can continue with demo data.
- Build may show a chunk-size warning due to rich dashboard/features; functionality is unaffected.
