# Мої тренування

Personal workout tracker: calendar, programs with exercise pictures, set-by-set logging, progress charts, body measurements, goals and progress photos. Ukrainian / Russian, classic or Liquid Glass look.

Static site (GitHub Pages) + Supabase for sign-in, data and private photos.

Setup: run `supabase-setup.sql` in the Supabase SQL editor, then put the project URL and anon/publishable key into `config.js`.


## teacher's space (`/teacher/`)

Personal tutor app: students, calendar with time zones, lesson reports, finances (school salaries, subscriptions, debts), ideas & tasks. Same Supabase project, table and sign-in as the workout app; its rows use `coll` names prefixed `ts_`. No extra SQL needed.

### AI lesson ideas (optional)

The student profile (Progress tab) can ask Claude for an analysis of recent lesson reports and ideas for the next lessons. It runs through the Supabase Edge Function in `supabase/functions/lesson-ideas/`, so the Anthropic API key never reaches the website.

1. Supabase dashboard → Edge Functions → Secrets: add `ANTHROPIC_API_KEY` with a key from console.anthropic.com (API usage is billed by Anthropic separately).
2. Optional: add a secret `AI_ALLOWED_EMAILS` with your email (comma-separated for several) so that people you share the app with can't use AI on your key.
3. Edge Functions → Deploy a new function → name it `lesson-ideas`, paste `supabase/functions/lesson-ideas/index.ts`, deploy (keep "Verify JWT" on).


## Мій щоденник (`/planner/`)

Personal planner: Today overview, week and month calendar, tasks (inbox, upcoming, overdue), notes with photos, weekly statistics and a focus timer. Ukrainian / English, three themes (Minimal, Pink glass, Cloud). Same Supabase project, table, photo bucket and sign-in as the workout app; its rows use `coll` names prefixed `pl_`. No extra SQL needed.
