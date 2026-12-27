# Phase 4 guide: series hub, checklist, two-layer cards, login and voting

## 1. Unzip into your project
Stop `npm run dev` (Ctrl+C), leave `phase-4.zip` in Downloads, then:

    cd D:\REINCARNATION_GUIDE
    tar -xf "$HOME\Downloads\phase-4.zip"
    git rm components/NoteItem.tsx

`NoteItem.tsx` is replaced by `NoteList.tsx`. No new packages are needed.

## 2. Add test data
Supabase > SQL Editor, in this order, once each:

1. `supabase/04_seed_test_data.sql`
2. `supabase/06_phase4_test_data.sql`

## 3. Check the login settings
Supabase > Authentication > URL Configuration:

- Site URL: `http://localhost:3000`
- Redirect URLs includes `http://localhost:3000/**`

## 4. Automatic checks

    npm test
    npm run typecheck
    npm run lint
    npm run build

`npm test` should report 8 passed.

## 5. Leak audit
Window 1: `npm run dev`
Window 2:

    cd D:\REINCARNATION_GUIDE
    node scripts/leak-audit.mjs

Expect 26 PASS lines and "No spoiler leaks found."

## 6. Try it yourself
Open http://localhost:3000 > **Test: Demon Forest Villager**.

| Do this | Expected |
|---|---|
| Look under the title | WEBTOON and Yen Press buttons |
| Manhwa, 60, Set shield | Checklist shows LIST-1, 15, 40. Two note cards |
| Tap "View method" on MH-20 | Popup with ingredients, steps, Updated Intel, Ch. 20 and 35 citations. No Ch. 90 |
| Close with Close, Esc or a tap outside | Popup closes |
| Tap a vote while logged out | Login page |
| Continue with Google | Back on the series page, button says "Log out" |
| Vote Life-Saver | Count goes to 1 and is highlighted |
| Tap Risky Gamble | Vote moves over |
| Refresh | Vote is still there |
| Tap the highlighted vote | Vote removed |
| Log out, Continue with Discord | Also works |
| Explore | Same cards, with series names |

## 7. Commit
Tick Phase 4 in README.md, then:

    git add .
    git status
    git commit -m "feat: phase 4 series hub, checklist, guide cards, login and voting" -m "Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_01NrC6HyZZfrkBD5ypWsYRdw"
    git push

`.env.local` must not be listed.

## Writing real content later
- **Official links:** `[{"label":"WEBTOON","url":"https://..."}]`. Only `https` links show.
- **Checklist:** `{"month_1":[{"text":"","source_format":"Manhwa","min_chapter":1}],"months_2_12":[],"year_2":[]}`
- **Citations:** `Ch. 20: first brewed; Ch. 35: tested`. Separate entries with `;`.
  An entry appears only after the reader passes every number in it, and
  entries without a number never appear. Avoid other numbers in the text.
- **Title, steps and prerequisites** are shown from `min_chapter`, so keep later
  events out of them. Put them in Updated Intel.

## Common problems
| Problem | Fix |
|---|---|
| Google "access blocked" | Add that email under Google Auth Platform > Audience > Test users |
| "Login did not finish" | Start and finish on the same address (`localhost:3000`, not `127.0.0.1`), same browser |
| Lands on `/?code=...` | Fix the Redirect URLs in step 3 |
| Votes show "–" | Send Claude the browser console errors (F12) |
