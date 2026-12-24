# Handoff notes (read at the start of each phase chat)

## Owner's working rules
- Give every new or changed code file as a downloadable file (full file, ready to save or replace).
- Give commands and instructions to check that everything works; ask for output when needed.
- Give git commands to commit every phase / every chat that changes files.
- Roadmap says one phase per chat; owner chose to do Phases 2 and 3 in one chat.

## Owner's setup
Windows PowerShell, folder D:\REINCARNATION_GUIDE, Node 24.22.1, repo github.com/yashwant11raj-cyber/REINCARNATION_GUIDE (branch main).
Browser downloads drop leading dots, so send multi-file phases as a zip (extract with tar -xf, safe for [slug] folders).

## Status (2026-12-24)
- Phases 0, 1, 2: COMPLETE and pushed. Admin role set.
- Phase 3: phase-3.zip and docs/phase-3-guide.md delivered. Owner has not yet reported running it.
  Tested here: unit tests, lint, build, 19-check leak audit on Postgres + PostgREST, browser click-through.

## Decisions that differ from the roadmap
- Env var is NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_...), not ANON_KEY.
- SQL has explicit GRANTs. Extra table series_request_votes; upvotes kept by trigger.
- DB functions: get_vote_counts(note_ids), consume_ai_check() (2 per UTC day). Use in Phases 4 and 6.
- profiles readable only by owner and admin. series_requests.format also allows 'Bug'.
- Checklist JSON: {month_1, months_2_12, year_2} arrays of {text, source_format, min_chapter}.
- localStorage "isekai.progress": { slug: { format: activeFormat, chapters: { format: n } } } (chapter kept per format).
- Spoiler filtering happens server-side in /api/notes using lib/shield.ts. Public Data API can still read published notes.

## Code layout
Next 16 (proxy.ts), Tailwind 4, TypeScript 5, ESLint 9, no src/ folder.
lib/{shield,progress,types}.ts, lib/supabase/*; hooks/useShieldedNotes.ts; app/api/notes/route.ts.
components: ProgressProvider (useProgress), SpoilerBar, SeriesNotes, NoteItem (temporary), Explorer, SeriesCard, Emblem, SiteNav, SiteFooter, ThemeToggle.
app/series/[slug]/page.tsx is basic; Phase 4 adds official links, checklist, two-layer cards (prerequisites, citations; reuse shieldNote rules), login, votes.
/community is a placeholder (Phase 6).
Test data: supabase/04_seed_test_data.sql (test-demon-forest, test-slow-alchemist); remove with 05 before launch.
Checks: npm test, node scripts/leak-audit.mjs (with dev server running).
