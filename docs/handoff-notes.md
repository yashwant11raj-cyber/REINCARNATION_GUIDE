# Handoff notes (read at the start of each phase chat)

## Owner's working rules
- Give every new or changed code file as a downloadable file (full file, ready to save or replace).
- Give commands and instructions to check that everything works; ask for output when needed.
- Give git commands to commit every phase / every chat that changes files.
- One phase per chat (roadmap).

## Owner's setup
Windows PowerShell, folder D:\REINCARNATION_GUIDE, Node 24.22.1, repo github.com/yashwant11raj-cyber/REINCARNATION_GUIDE (branch main).
Browser downloads drop leading dots, so send multi-file phases as a zip.

## Status (2026-12-24)
- Phase 0 and 1: done and pushed. Admin role step (1.3) not explicitly confirmed; check before Phase 5.
- Phase 2: phase-2.zip and docs/phase-2-guide.md delivered. Owner has not yet reported running it.
  Build, lint, typecheck and screenshots passed with a mock database, not the real project.

## Decisions that differ from the roadmap
- Env var is NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_...), not ANON_KEY.
- SQL has explicit GRANTs. Extra table series_request_votes; upvotes kept by trigger.
- DB functions: get_vote_counts(note_ids), consume_ai_check() (2 per UTC day). Use in Phases 4 and 6.
- profiles readable only by owner and admin. series_requests.format also allows 'Bug'.
- Checklist JSON: {month_1, months_2_12, year_2} arrays of {text, source_format, min_chapter}.
- Spoiler filtering is done in the app (Phase 3).

## Code layout (Phase 2)
Next 16 (proxy.ts, not middleware), Tailwind 4, TypeScript 5, ESLint 9, no src/ folder.
Theme tokens in app/globals.css (bg, surface, text, muted, accent, line); data-theme on <html>.
lib/supabase/{client,server,config}.ts; lib/types.ts; components/{SiteNav,SiteFooter,ThemeToggle,SeriesCard,Emblem}.tsx.
Emblem types: compass, sword, cauldron, book, crown. SeriesCard does not link yet (add /series/[slug] in Phase 4).
/explore (Phase 3) and /community (Phase 6) are placeholders.
