# Isekai Grimoire

A spoiler-safe survival handbook for reincarnation, regression and system-based
Manga, Manhwa and Web Novels. Unofficial fan-made commentary.

Stack: Next.js (App Router), Tailwind CSS, Supabase, Gemini API (admin drafting), Vercel.

## Run locally
    npm install
    npm run dev        # http://localhost:3000

Use `localhost`, not `127.0.0.1`: pages stay stuck on loading there.

Keys go in `.env.local` (see `.env.example`). Never commit that file.

## Database setup
Run these in the Supabase SQL Editor:
1. `supabase/01_schema.sql` (tables, security rules)
2. `supabase/02_verify.sql` (checks the setup)
3. Log in once on the site, then `supabase/03_make_admin.sql` with your email

4. `supabase/10_phase8_security.sql` (extra limits)
5. `supabase/12_close_public_notes.sql` (notes are served by the website only)
6. `supabase/13_remove_simulator.sql`
7. `supabase/11_rls_attack_test.sql` (every row should say PASS)

Test data files (04, 06, 08) are optional. 05 and 09 remove test data.
To add a series, edit and run `supabase/07_add_series_template.sql`.

The admin page is at `/admin`. It has no menu link.

## Checks
    npm test
    npm run typecheck
    npm run lint
    npm run build

## Progress
- [x] Phase 0: accounts and environment
- [x] Phase 1: database schema and Row Level Security
- [x] Phase 2: project scaffold and dual theme
- [x] Phase 3: multi-format Spoiler Shield
- [x] Phase 4: series hub, checklist, two-layer cards, login and voting
- [x] Phase 5: AI-assisted admin drafter
- [x] Phase 6: community board
- [x] Phase 7: error and edge-case testing
- [x] Phase 8: security and privacy audit
- [x] Phase 8.1: notes served by the website only
- [ ] Phase 9: deployment
- [ ] Phase 10: reader tools and Light Novel
- [ ] Phase 11: installable apps
- [ ] Phase 12: shield and discovery
- [ ] Phase 13: community feedback
