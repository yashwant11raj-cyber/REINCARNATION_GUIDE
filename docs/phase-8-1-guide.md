# Phase 8.1: notes are served by the website only

Do these in order.

## 1. Add the secret key
Supabase Dashboard > your Mumbai project > Project Settings > API Keys > Secret keys.
Copy the key (it starts with `sb_secret_`) and add this line to `.env.local`:

    SUPABASE_SECRET_KEY=sb_secret_your_key

Never paste it into a chat, a screenshot or `.env.example`, and never name it NEXT_PUBLIC_.

## 2. Add the files
    cd D:\REINCARNATION_GUIDE
    tar -xf "$HOME\Downloads\phase-8-1.zip"
    npm install
    npm test
    npm run typecheck
    npm run lint
    npm run build
Expected: 23 tests pass, no errors.

## 3. Database (Supabase SQL Editor)
1. Run `supabase/12_close_public_notes.sql`. Expected: "Success. No rows returned".
2. Run `supabase/11_rls_attack_test.sql`. Expected: 27 rows, all PASS.

## 4. Check
    node --env-file=.env.local scripts/check-setup.mjs
    node scripts/secret-audit.mjs

In one window `npm run dev`, in a second:

    node scripts/rls-audit.mjs
    node scripts/leak-audit.mjs

Every line should say PASS.
In the browser: a series page shows its checklist and notes, voting works, Explore works,
and `/admin` still lists your drafts.

## 5. Commit
    git status
    git add .env.example README.md package.json package-lock.json app lib scripts supabase tests docs/phase-8-1-guide.md
    git commit -m "security: serve notes and checklists through the website only" -m "Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_01NrC6HyZZfrkBD5ypWsYRdw"
    git push
`.env.local` must not appear in `git status`.
