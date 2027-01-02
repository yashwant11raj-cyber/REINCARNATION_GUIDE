# Handoff notes (read at the start of each phase chat)

## Owner's working rules
- Give every new or changed code file as a download (full file; zip for several, browsers drop leading dots).
- Give commands to check it works, ask for output when needed, and give git commands to commit.
- When asked for an opinion, give it with questions before any files.

## Setup
Windows PowerShell, D:\REINCARNATION_GUIDE, Node 24, repo yashwant11raj-cyber/REINCARNATION_GUIDE (main).
Supabase in Mumbai. Open the site at http://localhost:3000, not 127.0.0.1.
.env.local: Supabase URL, publishable key, SUPABASE_SECRET_KEY, GEMINI_API_KEY,
GEMINI_MODEL=gemini-3.5-flash-lite, NEXT_PUBLIC_DISCORD_INVITE. Never commit it.

## Status (2027-01-01)
Phases 0-8 and 8.1 COMPLETE. Phase 9 in progress: phase-9.zip delivered (docs/phase-9-guide.md).

## Decisions
- Free, no ads. Website, Android, Windows, iPhone (PWA).
- AI Simulator removed entirely. Gemini is used only by the admin drafter.
- Light Novel = 4th format, tracked by volume (Phase 10).
- The Spoiler Shield trusts the reader's entered progress.
- Privacy page; accounts are for 18+ (stated, not verified).

## Code notes
- Next 16 (proxy.ts). Notes/checklists are read only via lib/supabase/published.ts (secret key).
- Official link allowlist: lib/publishers.ts. SQL order for a new project: 01, 10, 12, 13, then 11 to test.
- Checks: npm test, typecheck, lint, build; scripts/*-audit.mjs (leak-audit needs test data 04 + 06).
