# Phase 9: put the website online

## Part A: new code
1. Add a line to `.env.local` with the public contact address for the site:

       NEXT_PUBLIC_CONTACT_EMAIL=your-site-address@gmail.com

2. Stop `npm run dev`, then:

       cd D:\REINCARNATION_GUIDE
       tar -xf "$HOME\Downloads\phase-9.zip"
       git --literal-pathspecs rm -r -q -- "app/series/[slug]/simulator" app/api/simulator components/Simulator.tsx components/SimulatorLink.tsx lib/simulate.ts scripts/simulator-audit.mjs tests/simulate.test.ts
       Remove-Item -Recurse -Force .next
       npm install
       npm test
       npm run typecheck
       npm run lint
       npm run build

   Expected: 20 tests pass, no errors. `.next` is only the build cache.

## Part B: database (Supabase SQL Editor)
1. Run `supabase/13_remove_simulator.sql`. Confirm the destructive-operation warning:
   it deletes only the simulator's usage counts.
2. Run `supabase/11_rls_attack_test.sql`. Expected: 26 rows, all PASS.

## Part C: last local checks, then remove test data
With `npm run dev` running, in a second window:

    node scripts/rls-audit.mjs
    node scripts/leak-audit.mjs
    node scripts/admin-audit.mjs
    node scripts/content-audit.mjs

Open http://localhost:3000/privacy and check your email shows.
Then stop the app, run `npm run build` and `node scripts/secret-audit.mjs`.
All PASS: run `supabase/05_remove_test_data.sql` (this deletes the test series).
`leak-audit` will not work after this, because its test data is gone.

## Part D: commit
    git status
    git add .env.example README.md package.json package-lock.json vercel.json app components scripts supabase tests docs
    git commit -m "feat: phase 9 privacy page, remove simulator, prepare deployment" -m "Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_01NrC6HyZZfrkBD5ypWsYRdw"
    git push

`.env.local` must not be listed.

## Part E: Vercel
1. Sign in at vercel.com with GitHub (Hobby plan).
2. Add New > Project > import `REINCARNATION_GUIDE`.
3. Before deploying, add these Environment Variables, copying values from `.env.local`:

   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
   - SUPABASE_SECRET_KEY
   - GEMINI_API_KEY
   - GEMINI_MODEL
   - NEXT_PUBLIC_CONTACT_EMAIL
   - NEXT_PUBLIC_DISCORD_INVITE

4. Deploy, and copy your address (like `https://something.vercel.app`).

Changing a variable later needs a redeploy.

## Part F: tell login about the new address
1. Supabase > Authentication > URL Configuration:
   - Site URL: `https://YOUR-ADDRESS.vercel.app`
   - Redirect URLs: add `https://YOUR-ADDRESS.vercel.app/**` and keep `http://localhost:3000/**`
2. Google Cloud > Google Auth Platform > Branding: add the home page
   `https://YOUR-ADDRESS.vercel.app` and privacy policy `.../privacy`.
   Then Audience > Publish app.

The Google and Discord callback URLs stay as they are (they point to Supabase).

## Part G: check the live site
| Do this | Expected |
|---|---|
| Open it on your phone | Loads, no sideways scrolling |
| Log in with Google, then Discord | Returns to the live site, not localhost |
| /admin with your account | The drafter opens |
| /admin logged out | Sends you home |
| /privacy | Your contact email shows |

The checks also run against the live site:

    node scripts/admin-audit.mjs https://YOUR-ADDRESS.vercel.app

## Part H: content
Add real series with `07_add_series_template.sql`, then draft notes at `/admin`.
Write in your own words, check every chapter number, and link only official sites.
