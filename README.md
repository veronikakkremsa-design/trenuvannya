# Мої тренування

Personal workout tracker: calendar, programs with exercise pictures, set-by-set logging, progress charts, body measurements, goals and progress photos. Ukrainian / Russian, classic or Liquid Glass look.

Static site (GitHub Pages) + Supabase for sign-in, data and private photos.

Setup: run `supabase-setup.sql` in the Supabase SQL editor, then put the project URL and anon/publishable key into `config.js`.


## teacher's space (`/teacher/`)

Personal tutor app: students, calendar with time zones, lesson reports, finances (school salaries, subscriptions, debts), ideas & tasks. Same Supabase project, table and sign-in as the workout app; its rows use `coll` names prefixed `ts_`. No extra SQL needed.
