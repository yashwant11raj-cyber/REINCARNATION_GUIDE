// Checks your keys and database. Prints no secrets, so the output is safe to share.
// Run from the project folder:  node --env-file=.env.local scripts/check-setup.mjs

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const gemini = process.env.GEMINI_API_KEY;

let failed = 0;
const report = (ok, label, hint = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${!ok && hint ? `  ->  ${hint}` : ""}`);
};

const major = Number(process.versions.node.split(".")[0]);
report(major >= 22, `Node.js ${process.versions.node}`, "install the current LTS");
report(Boolean(url), "Supabase URL is set", "add it to .env.local");
report(Boolean(key?.startsWith("sb_publishable_")), "Publishable key is set",
  "it must start with sb_publishable_");
report(Boolean(process.env.SUPABASE_SECRET_KEY?.startsWith("sb_secret_")), "Secret key is set",
  "add SUPABASE_SECRET_KEY to .env.local; it starts with sb_secret_");
report(Boolean(gemini), "Gemini key is set", "add it to .env.local");

async function attempt(label, fn) {
  try {
    await fn();
  } catch (error) {
    report(false, label, error.cause?.code ?? error.message);
  }
}

if (url && key) {
  const headers = { apikey: key, "Content-Type": "application/json" };

  await attempt("Supabase Auth", async () => {
    const res = await fetch(`${url}/auth/v1/settings`, { headers });
    report(res.ok, "Supabase Auth reachable", `HTTP ${res.status}: check URL and key`);
    if (!res.ok) return;
    const { external } = await res.json();
    report(external?.google, "Google login enabled", "Authentication > Sign In / Providers");
    report(external?.discord, "Discord login enabled", "Authentication > Sign In / Providers");
  });

  await attempt("Database", async () => {
    const read = await fetch(`${url}/rest/v1/series?select=id&limit=1`, { headers });
    report(read.ok, "Public can read series",
      `HTTP ${read.status}: run supabase/01_schema.sql (expected to fail before Phase 1)`);
    if (!read.ok) return;
    const write = await fetch(`${url}/rest/v1/guide_notes`, {
      method: "POST", headers, body: "{}",
    });
    report(write.status === 401 || write.status === 403,
      "Logged-out write is blocked", `HTTP ${write.status}: paste this output to Claude`);
  });
}

const secret = process.env.SUPABASE_SECRET_KEY;
if (url && secret) {
  await attempt("Secret key", async () => {
    const res = await fetch(`${url}/rest/v1/guide_notes?select=id&limit=1`, { headers: { apikey: secret } });
    report(res.ok, "Server can read notes", `HTTP ${res.status}: check SUPABASE_SECRET_KEY`);
  });
}

if (gemini) {
  await attempt("Gemini", async () => {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
      headers: { "x-goog-api-key": gemini },
    });
    const body = await res.json();
    report(res.ok, "Gemini key works", `HTTP ${res.status}: ${body.error?.message ?? ""}`);
  });
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exitCode = failed ? 1 : 0;
