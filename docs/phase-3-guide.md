# Phase 3 guide: the Spoiler Shield

## 1. Unzip into your project
Stop `npm run dev` (Ctrl+C), leave `phase-3.zip` in Downloads, then:

    cd D:\REINCARNATION_GUIDE
    tar -xf "$HOME\Downloads\phase-3.zip"

No new packages, so `npm install` is not needed.

## 2. Add test data
Supabase > SQL Editor: run `supabase/04_seed_test_data.sql` once.
It adds two made-up series and eight notes (one is a draft that must never show).

## 3. Automatic checks

    npm test
    npm run typecheck
    npm run lint
    npm run build

`npm test` should report 5 passed.

## 4. Leak audit
Window 1:

    npm run dev

Window 2:

    cd D:\REINCARNATION_GUIDE
    node scripts/leak-audit.mjs

Every line should be PASS, ending "No spoiler leaks found."
The audit expects only the test data for these two test series.

## 5. Try it yourself
Open http://localhost:3000 and click **Test: Demon Forest Villager**.

| Do this | Expected |
|---|---|
| First visit | No notes until you set a chapter |
| Manhwa, 19, Set shield | MH-1 only |
| Manhwa, 49 | MH-1 and MH-20, no Updated Intel |
| Manhwa, 50 | Updated Intel appears |
| Choose Web Novel | Chapter box is empty; 50 is not carried over |
| Web Novel, 5 | WN-5 only |
| Refresh | Format and chapter are remembered |
| Explore | Your notes, plus a blurred card for the Alchemist series |

Changing the dropdown or box does nothing until you press **Set shield**.

## 6. Commit
Tick Phase 3 in README.md, then:

    git add .
    git status
    git commit -m "feat: phase 3 multi-format spoiler shield" -m "Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_01NrC6HyZZfrkBD5ypWsYRdw"
    git push

## Before launch
Run `supabase/05_remove_test_data.sql` to delete the test series. Keep them
until Phase 7 testing is done.

## How it works
- Your list is saved in the browser. Each format keeps its own chapter.
- `/api/notes` filters on the server; hidden text is not sent to the page.
- The shield is a reading aid, not secrecy: someone who queries Supabase
  directly can still read published notes.
