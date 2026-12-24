# Handoff notes (read at the start of each phase chat)

## Owner's working rules
- Give every new or changed code file as a downloadable file (full file, ready to save or replace).
- Give commands and instructions to check that everything works; ask for output when needed.
- Give git commands to commit every phase / every chat that changes files (git init instructions came in Phase 0).
- One phase per chat.

## Status (2026-12-24)
Phase 0 and 1 files delivered. Owner has not yet reported running them.
Schema tested on local Postgres 16 with a stubbed Supabase auth, not on the real project.

## Decisions that differ from the roadmap
- Env var is NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_...), not ANON_KEY (legacy keys are being retired).
- SQL has explicit GRANTs (new Supabase requirement).
- Extra table series_request_votes; upvotes maintained by trigger.
- DB functions: get_vote_counts(note_ids) and consume_ai_check() (2 per UTC day). Use them in Phases 4 and 6.
- profiles are readable only by their owner and admin. Default username is random.
- series_requests.format also allows 'Bug'.
- Checklist JSON: {month_1, months_2_12, year_2} arrays of {text, source_format, min_chapter}.
- Spoiler filtering is planned in the app (Phase 3); published notes are readable through the public API.

## Files in repo
README.md, .gitignore, .env.example, docs/phase-0-1-guide.md, scripts/check-setup.mjs, supabase/01_schema.sql, 02_verify.sql, 03_make_admin.sql
