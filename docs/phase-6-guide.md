# Phase 6 guide: survival simulator and community board

## 1. Unzip into your project
Stop `npm run dev` (Ctrl+C), leave `phase-6.zip` in Downloads, then:

    cd D:\REINCARNATION_GUIDE
    tar -xf "$HOME\Downloads\phase-6.zip"

No new packages and no database changes.

## 2. Settings in .env.local
Keep the Gemini model that worked for you:

    GEMINI_MODEL=gemini-3.5-flash-lite

Optional Discord button on the Community page. In Discord: your server >
Invite People > Edit invite link > Expire after: Never. Then add:

    NEXT_PUBLIC_DISCORD_INVITE=https://discord.gg/yourcode

Restart `npm run dev` after editing `.env.local`.

## 3. Automatic checks

    npm test
    npm run typecheck
    npm run lint
    npm run build

`npm test` should report 16 passed.

## 4. Lock checks
Window 1: `npm run dev`
Window 2:

    cd D:\REINCARNATION_GUIDE
    node scripts/simulator-audit.mjs
    node scripts/admin-audit.mjs
    node scripts/leak-audit.mjs

Each should end with a success line. The leak audit needs the test data
(04 and 06).

## 5. Try the simulator
| Do this | Expected |
|---|---|
| Demon Forest page, Manhwa, 19 | "Test your survival odds" under the checklist |
| Click it while logged out | Asks you to log in |
| Log in | "Checks used today: 0/2" |
| "I woke up in the forest with no magic and nothing to eat." | A rating and steps, each with "From: MH-..." |
| Read the steps | Nothing about notes after chapter 19 |
| Ask a second time | 2/2 |
| Ask a third time | "Daily limit reached (2/2)." |

A failed Gemini call still counts as one of the two. To reset today's count
while testing, run this in the Supabase SQL Editor (it resets everyone):

    delete from public.ai_usage_logs where used_date = (now() at time zone 'utc')::date;

The day changes at midnight UTC, which is 05:30 in India.

## 6. Try the community page
| Do this | Expected |
|---|---|
| Open /community logged out | List visible, no form |
| Log in, submit a request | It appears as "Planned" |
| Tap the arrow | Count 1; tap again, 0 |
| As admin, change the status | Stays after refresh |
| As admin, Delete | Request is removed |

## 7. Commit
Tick Phase 6 in README.md, then:

    git add .
    git status
    git commit -m "feat: phase 6 survival simulator and community board" -m "Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_01NrC6HyZZfrkBD5ypWsYRdw"
    git push

`.env.local` must not be listed.

## Limits to know
- The simulator only shows advice that points to one of your notes, but the AI
  can still word it wrongly or add detail. It is labelled as AI-generated.
- The 2-per-day limit is per account. Google's free daily quota is shared by
  everyone, so a few busy users can use it up.
- Requests are public, and one account can submit many. Delete spam as admin.
