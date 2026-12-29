# Handoff notes (read at the start of each phase chat)

## Owner's working rules
- Give every new or changed code file as a downloadable file (full file, ready to save or replace).
- Give commands and instructions to check that everything works; ask for output when needed.
- Give git commands to commit every phase / every chat that changes files.
- Roadmap says one phase per chat; owner chose to do Phases 2 and 3 in one chat.

## Owner's setup
Windows PowerShell, folder D:\REINCARNATION_GUIDE, Node 24.22.1, repo github.com/yashwant11raj-cyber/REINCARNATION_GUIDE (branch main).
Browser downloads drop leading dots, so send multi-file phases as a zip (extract with tar -xf, safe for [slug] folders).

## Status (2026-12-27)
- Phases 0 to 3: COMPLETE and pushed (Phase 3 commit 3e53ffd). Admin role set.
  Phase 3: unit tests, lint, build and 19-check leak audit passed on the owner's machine.
- Owner removed the test data (05). Re-run supabase/04_seed_test_data.sql before Phase 4 testing or the leak audit.
- Phase 4: COMPLETE and pushed (commit 29ea513). Owner's tests, lint, build and 26-check leak audit
  passed, and the owner reports trying the whole step 6 click-through.
- Test data (04 + 06) is currently loaded in the owner's database.
- Phase 5: COMPLETE and pushed (commit 758dae2). Owner reports step 5 click-through works.
- Owner's Gemini check: 3.8-flash returned 503 (high demand); gemini-3.5-flash-lite passed.
  Use GEMINI_MODEL=gemini-3.5-flash-lite (also needed in Vercel env vars, Phase 9).
- Seen once: flash-lite draft rejected with "bad update chapter".
  TO FIX IN PHASE 7 (owner asked to defer): see cleanDrafts in lib/draft.ts and buildPrompt.
- Owner ran supabase/07; unknown whether placeholders were edited (slug series-title-here).
- Phase 6: phase-6.zip and docs/phase-6-guide.md delivered (2026-12-28). Owner has not yet reported
  running it. Tested here: 16 unit tests, lint, build, audits, browser flow with stand-in Gemini/login.
- Phase 6: COMPLETE. Owner confirms steps 5 and 6 work. Login fix pushed (743e11e).
- Phase 7: phase-7.zip and docs/phase-7-guide.md delivered (2026-12-29). Owner has not yet reported
  running it. Fixed: phone overflow with long words, instant votes, parallel Explore queries, link
  loading bar, broken Updated Intel drafts, error/not-found pages. Tested here (18 tests, audits,
  320/375/1100 px stress test with stand-in services).
- Owner's Supabase region is eu-west-1. Guide Part B recommends a new Mumbai project (optional);
  confirm whether they moved. Phase 9: match Vercel function region to Supabase (Mumbai = bom1).
- Next after Phase 7 passes: Phase 8 (security and privacy audit).
- "Upgradation phase" the owner refers to = Phase 9 (tasks 9.4, 9.5).
- TO DO IN PHASE 7 (owner deferred): some actions feel slow. Timings (next start, 2026-12-28):
  Supabase direct ~430-500 ms warm (up to 1 s first), series page and notes API ~500 ms, static
  community page ~5 ms. So most time is the Supabase round trip. Check project region (not yet
  given), reduce sequential Supabase calls (proxy auth + page queries), add loading feedback.

## Phase 6 facts
- /series/[slug]/simulator + /api/simulator (lib/simulate.ts): series name not sent to the model; steps
  without a valid note number are dropped. A check is consumed before calling Gemini (failures count).
- /community: components/RequestBoard.tsx; admin can change status/delete. NEXT_PUBLIC_DISCORD_INVITE optional.
- lib/gemini.ts now retries once on 503.
- For Phase 8: no per-user limit on creating series requests (needs a DB trigger).

## Phase 5 facts
- lib/gemini.ts generateJson(system, user, schema): generateContent, responseFormat.text mimeType
  "APPLICATION_JSON"; model env GEMINI_MODEL, default gemini-3.8-flash. Reuse in Phase 6.
- lib/draft.ts (spoiler caps), lib/admin.ts getAdmin(), app/admin, app/api/admin/generate-draft, components/admin/*.
- Free-tier daily request limit may be low (third-party reports: about 20/day for 3.8 Flash, unverified).
  Phase 6 simulator shares it across all users: handle 429 clearly, consider gemini-3.5-flash-lite.
- No UI for adding series (supabase/07 template) or editing checklists.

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
lib/{shield,progress,types,redirect}.ts, lib/supabase/*; hooks/{useShieldedData,useShieldedNotes,useUser,useVotes}.ts.
Routes: app/api/{notes,checklist}, app/auth/callback, app/login, app/series/[slug].
components: ProgressProvider, SpoilerBar, SeriesChecklist, SeriesNotes, NoteList, NoteDialog, NoteBadges, VoteButtons, OfficialLinks, AuthButton, LoginButtons, Explorer, SeriesCard, Emblem, SiteNav, SiteFooter, ThemeToggle.
Content formats: official_links [{label,url https}]; citations "Ch. 20: text; Ch. 35: text" (entry shown only when all its numbers <= reader chapter; numberless hidden). Phase 5 drafter must produce this.
"Test your survival odds" button is Phase 6. package.json has "type": "module".
/community is a placeholder (Phase 6).
Test data: supabase/04_seed_test_data.sql then 06_phase4_test_data.sql; remove with 05 before launch.
Checks: npm test, node scripts/leak-audit.mjs (with dev server running).
