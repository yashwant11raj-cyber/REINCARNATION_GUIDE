# Phase 2 guide: scaffold, themes and series cards

## 1. Unzip into your project
Leave `phase-2.zip` in Downloads. In PowerShell:

    cd D:\REINCARNATION_GUIDE
    Expand-Archive -Path "$HOME\Downloads\phase-2.zip" -DestinationPath . -Force

This adds the new files and replaces `README.md`. `.env.local` is not touched.

## 2. Install and check

    npm install
    npm run typecheck
    npm run lint
    npm run build

All four should finish without errors.

## 3. Run it

    npm run dev

Open http://localhost:3000 (stop the server later with Ctrl+C).

| Check | Expected |
|---|---|
| Status line | "Database connected: 0 series. Showing sample covers." |
| Theme button | Switches dark and parchment |
| Refresh in parchment | Stays parchment, no dark flash |
| Library, Explore, Community | Each opens; the current one is highlighted |
| F12, device toolbar, 375 px wide | Two cards per row, no sideways scrolling |
| F12 > Console | No red errors |

## 4. Commit

    git add .
    git status

Check that `.env.local`, `node_modules` and `.next` are NOT listed. Tick Phase 2
in README.md, run `git add README.md`, then:

    git commit -m "feat: phase 2 app scaffold, dual theme and series cards" -m "Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_01NrC6HyZZfrkBD5ypWsYRdw"
    git push

## Files in this phase

| File | Purpose |
|---|---|
| `package.json`, `package-lock.json` | Packages and commands |
| `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs` | Tool settings |
| `proxy.ts`, `lib/supabase/*` | Supabase connection and session refresh |
| `lib/types.ts` | Shared types |
| `app/layout.tsx`, `app/globals.css` | Page frame and both themes |
| `app/page.tsx` | Library home page |
| `app/explore/page.tsx`, `app/community/page.tsx` | Placeholders |
| `components/*` | Navigation, footer, theme button, series card, emblems |
