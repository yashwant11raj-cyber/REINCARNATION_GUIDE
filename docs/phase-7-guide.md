# Phase 7 guide: error and edge-case testing

## What was fixed
- Very long words no longer push pages sideways on a phone.
- A vote shows as soon as you tap it, and rolls back if saving fails.
- Explore asks the database for both lists at once, not one after the other.
- A loading bar shows under the menu item or series cover you tapped, while it loads.
- A draft with a broken "Updated Intel" is kept, without that part.
- Clear pages for "not found" and "failed to load", with a working Try again.

## Part A: install and test

### 1. Unzip
Stop the app (Ctrl+C), leave `phase-7.zip` in Downloads, then:

    cd D:\REINCARNATION_GUIDE
    tar -xf "$HOME\Downloads\phase-7.zip"

### 2. Build check (roadmap task 7.1)

    npm test
    npm run typecheck
    npm run lint
    npm run build

`npm test` should report 18 passed.

### 3. Leak and lock checks (task 7.2)
Run `npm run dev`, then in a second window:

    node scripts/leak-audit.mjs
    node scripts/admin-audit.mjs
    node scripts/simulator-audit.mjs

### 4. Simulator limit (task 7.3)
Reset today's count in the Supabase SQL Editor:

    delete from public.ai_usage_logs where used_date = (now() at time zone 'utc')::date;

Ask the simulator three times. The third must say "Daily limit reached (2/2)."

### 5. Phone check (task 7.4)
Run `supabase/08_stress_test_data.sql`. In the browser press F12, choose the
device toolbar and set the width to 375.

| Page | Expected |
|---|---|
| Home, the "Stress" series (Manga, chapter 5) | No sideways scrolling |
| View method on the long card | Popup scrolls up and down only |
| Explore, Community, Simulator, Admin | No sideways scrolling |
| /series/nothing | "This page is not in the grimoire" |

Then run `supabase/09_remove_stress_data.sql`.

### 6. Commit
Tick Phase 7 in README.md, then:

    git add .
    git status
    git commit -m "fix: phase 7 edge cases, faster votes and error pages" -m "Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_01NrC6HyZZfrkBD5ypWsYRdw"
    git push

## Part B (recommended): move the database closer to you
Your project is in Ireland (eu-west-1). If most readers are in or near India,
a Mumbai project should cut much of the waiting. A project's region cannot be
changed, so you make a new one. Do it now, while you only have test data.
Series and notes you added yourself are NOT copied.

1. supabase.com > New project > region **South Asia (Mumbai)**. Keep the old one for now.
2. SQL Editor: run `01_schema.sql`, `02_verify.sql`, `04_seed_test_data.sql`,
   `06_phase4_test_data.sql`.
3. Copy the new callback URL (`https://NEW-REF.supabase.co/auth/v1/callback`)
   and ADD it in Google Cloud (Authorised redirect URIs) and Discord (Redirects).
4. New Supabase project > Authentication > enable Google and Discord with the
   same Client IDs and Secrets.
5. Authentication > URL Configuration: Site URL `http://localhost:3000`,
   Redirect URLs `http://localhost:3000/**`.
6. In `.env.local`, replace the Supabase URL and publishable key. Save the old
   two lines somewhere private until you are happy.
7. Restart `npm run dev`, then run
   `node --env-file=.env.local scripts/check-setup.mjs`
8. Log in once, then run `03_make_admin.sql` with your email.
9. Run `node --env-file=.env.local scripts/time-check.mjs` and compare.
10. When all is well, remove the old callback URL from Google and Discord and
    pause or delete the Ireland project.

Nothing in this part changes your code, so there is nothing to commit.
