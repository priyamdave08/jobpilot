# JobPilot

A personal job search command center powered by an AI agent. Upload your resume once, log applications as you submit them, and let Claude score fit, suggest tailoring, draft cover letters, track status via Gmail, and deliver weekly digests — with every agent action visible and explainable.

## Tech Stack

- **Framework:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS + custom shadcn-style components
- **Database:** Supabase (Postgres + Auth + Storage)
- **AI:** Anthropic Claude API (`claude-sonnet-4-6`) with structured JSON output
- **Email:** Gmail API via Google OAuth 2.0 (optional)
- **Deployment:** Vercel with Cron Jobs

## Getting Started

### 1. Clone and install

```bash
cd Projects/jobpilot
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the SQL migration in `supabase/migrations/001_schema.sql` via the SQL Editor
3. Enable Email auth and Google OAuth in Authentication → Providers
4. Copy your project URL and keys

### 3. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in all values:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (for cron jobs) |
| `ANTHROPIC_API_KEY` | Anthropic API key |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | `http://localhost:3000/api/gmail/callback` |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` |
| `CRON_SECRET` | Random secret for Vercel cron auth |

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

| Feature | Description |
|---------|-------------|
| Resume parsing | AI extracts skills, education, achievements into editable profile |
| Fit scoring | 0–100 score with matched/missing skills and reasoning |
| Tailoring | Per-role resume suggestions and keyword gaps |
| Cover letters | AI-drafted, editable cover letters per application |
| Follow-ups | Draft follow-up emails for stale applications (>14 days) |
| Gmail integration | Optional OAuth — classifies emails, updates status |
| Weekly digest | Sunday cron generates narrative summary + stats |
| Agent activity feed | Chronological log of every agent action |

## API Routes

```
POST /api/agent/parse-resume
POST /api/agent/score-fit
POST /api/agent/tailor-resume
POST /api/agent/draft-cover-letter
POST /api/agent/draft-followup
POST /api/agent/classify-email
GET  /api/cron/poll-gmail        (Vercel cron, every 4h)
GET  /api/cron/weekly-digest     (Vercel cron, Sunday 4 AM UTC)
```

## Deploy to Vercel

1. Push to GitHub
2. Import in Vercel
3. Add all environment variables
4. Cron jobs are configured in `vercel.json`
5. Set `GOOGLE_REDIRECT_URI` to your production domain

## Design

Black & gold premium aesthetic. Agent-generated content is marked with a gold left-border and "AI Agent" label, with collapsible reasoning sections.
