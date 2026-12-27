# Phase 5 guide: AI-assisted admin drafter

## 1. Unzip into your project
Stop `npm run dev` (Ctrl+C), leave `phase-5.zip` in Downloads, then:

    cd D:\REINCARNATION_GUIDE
    tar -xf "$HOME\Downloads\phase-5.zip"

No new packages and no database changes. Your `.env.local` already has the
Gemini key and is not touched.

## 2. Check Gemini

    node --env-file=.env.local scripts/check-gemini.mjs

Expect `PASS  gemini-3.8-flash answered: ...`.
If it says 404 or quota exceeded, add this line to `.env.local`, then run again:

    GEMINI_MODEL=gemini-3.5-flash-lite

## 3. Automatic checks

    npm test
    npm run typecheck
    npm run lint
    npm run build

`npm test` should report 13 passed.

## 4. Lock check
Window 1: `npm run dev`
Window 2:

    cd D:\REINCARNATION_GUIDE
    node scripts/admin-audit.mjs

Expect three PASS lines and "Admin tools are locked."

## 5. Try it
Log in with your admin account and open http://localhost:3000/admin
(there is no menu link; type the address).

Choose **Test: Demon Forest Villager**, Manhwa, max chapter **10**, and paste:

    Chapter 4: the hero dries red forest mushrooms on flat stones for two days,
    which makes them safe to eat. Chapter 9: he learns salting them first cuts
    drying to one day. Chapter 30: the mushrooms turn out to attract wolves.

| Do this | Expected |
|---|---|
| Generate drafts | "Saved 1 draft(s)" or more, shown under Drafts |
| Open the draft | No mention of wolves or chapter 30 anywhere |
| Look at "Approve & Publish" | Greyed out until you tick the checkbox |
| Edit, then Save draft | "Saved." |
| Tick, then Approve & Publish | Moves to the Published tab |
| Series page, Manhwa, chapter 10 | The new card appears |
| Published tab > Unpublish | Card disappears from the series page |
| Delete | Removed for good |
| Log out, open /admin | Sent to the home page |

The AI can word things differently each time, and it can be wrong. Read every
line before publishing.

## 6. Commit
Tick Phase 5 in README.md, then:

    git add .
    git status
    git commit -m "feat: phase 5 AI-assisted admin drafter and review queue" -m "Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_01NrC6HyZZfrkBD5ypWsYRdw"
    git push

`.env.local` must not be listed.

## Adding real series
Edit and run `supabase/07_add_series_template.sql`. There is no screen for adding
series or editing checklists yet; both are done in Supabase (Table Editor).

## What the spoiler check can and cannot do
It throws away a draft whose chapter numbers go past your limit. It cannot spot
a spoiler written without a chapter number. That is your review's job.

## Free tier
Requests per day are limited (check AI Studio > Rate limits). One click is one
request and can return up to 5 cards. Google may use free-tier text, so paste
only your own notes, never private information.
