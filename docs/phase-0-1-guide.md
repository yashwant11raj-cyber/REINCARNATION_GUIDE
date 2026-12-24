# Phase 0 and Phase 1 guide

## Where each file goes

    isekai-compendium/
      .gitignore
      .env.example
      .env.local              <- you create this; never commit it
      README.md
      docs/phase-0-1-guide.md
      scripts/check-setup.mjs
      supabase/01_schema.sql
      supabase/02_verify.sql
      supabase/03_make_admin.sql

Some browsers drop the leading dot on download. Make sure the names are exactly
`.gitignore` and `.env.example` (not `gitignore` or `.gitignore.txt`).

---

## Phase 0: accounts and tools

### 0.1 Install Node.js and Git
Install the LTS version from nodejs.org (24 or newer) and Git from git-scm.com.
Open a NEW terminal and check:

    node -v
    npm -v
    git --version

### 0.2 GitHub
Create an account and a repository named `isekai-compendium`. Do NOT add a README,
.gitignore or licence there; it must be empty.

### 0.3 Supabase
1. supabase.com > New project (free). Pick a region near you (Mumbai if offered).
   Save the database password in a password manager.
2. Click **Connect** at the top, or Project Settings > API Keys. Copy the
   **Project URL** and the **Publishable key** (`sb_publishable_...`).
3. Do not use the legacy `anon` key, and never put a `sb_secret_` key in this project.

### 0.4 Gemini key
aistudio.google.com > Get API key > Create API key. Copy it.

### 0.5 Create .env.local
Copy `.env.example`, rename the copy to `.env.local`, and paste your three values.

### 0.6 Enable Google login
Your callback URL is: `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`
(also shown on the Google provider panel in Supabase).

1. console.cloud.google.com > create a project > Google Auth Platform.
2. Branding: app name and your email. Audience: External. While the app is in
   "Testing", add your own email under Test users.
3. Clients > Create client > Web application.
   - Authorised JavaScript origins: `http://localhost:3000`
   - Authorised redirect URIs: the callback URL above
4. Copy the Client ID and Client Secret.
5. Supabase > Authentication > Sign In / Providers > Google: enable, paste, save.

### 0.7 Enable Discord login
1. discord.com/developers/applications > New Application.
2. OAuth2: add the same callback URL under Redirects and save.
3. Copy the Client ID and Client Secret.
4. Supabase > Authentication > Sign In / Providers > Discord: enable, paste, save.

### 0.8 Set the redirect URLs
Supabase > Authentication > URL Configuration:
- Site URL: `http://localhost:3000`
- Redirect URLs: `http://localhost:3000/**`

### 0.9 Vercel
Create a free (Hobby) account using "Continue with GitHub". Nothing to deploy yet.

### 0.10 Check Phase 0
From the project folder:

    node --env-file=.env.local scripts/check-setup.mjs

Everything should PASS except "Public can read series", which fails until Phase 1.

### 0.11 Git: initialise and commit Phase 0
First time on this computer only:

    git config --global user.name "Your Name"
    git config --global user.email "you@example.com"

In the project folder:

    git init
    git branch -M main
    git add .gitignore .env.example README.md docs scripts
    git status

`.env.local` must NOT appear in the list. Then (replace YOUR-USERNAME):

    git commit -m "chore: phase 0 project setup"
    git remote add origin https://github.com/YOUR-USERNAME/isekai-compendium.git
    git push -u origin main

---

## Phase 1: database

### 1.1 Create the tables
Supabase > SQL Editor > New query. Paste all of `supabase/01_schema.sql` > Run.
Expected: "Success. No rows returned". If Supabase shows a warning first, read it
and confirm. Run this file only once. An "already exists" error on a second run
is harmless, because the whole run is rolled back.

### 1.2 Verify
Run `supabase/02_verify.sql` in a new query. All 12 rows should say PASS.
Then run the check script again; now every line should PASS:

    node --env-file=.env.local scripts/check-setup.mjs

### 1.3 First login and admin role
The app has no login button yet, so open this in your browser
(replace YOUR-PROJECT-REF, and use `provider=discord` if you prefer):

    https://YOUR-PROJECT-REF.supabase.co/auth/v1/authorize?provider=google

Sign in. You will land on a localhost page that does not load. That is expected.
**Do not copy or share that address: it contains your login token.** Close the tab.

Check Authentication > Users shows you. Then put your email into
`supabase/03_make_admin.sql` in the SQL Editor (not in the saved file) and run it.
The result should show one row with role `admin`.

### 1.4 Commit Phase 1
Edit README.md and tick both boxes (`- [x]`). Then:

    git add supabase README.md
    git status
    git commit -m "feat: phase 1 database schema and row level security"
    git push

---

## Common problems

| Problem | Fix |
|---|---|
| `node: .env.local: not found` | Run from the project folder; check the file name |
| Google "access blocked" | Add your email under Audience > Test users |
| `redirect_uri_mismatch` | Callback URL in Google/Discord must match exactly |
| Gemini 403 about verification | Follow the verification prompt in AI Studio |
| `git push` rejected | The GitHub repo was not empty; send Claude the error |
| Project "paused" | Free Supabase projects pause when idle; restore from dashboard |
