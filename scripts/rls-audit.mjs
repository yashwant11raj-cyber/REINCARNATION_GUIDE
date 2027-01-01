// Roadmap 8.2: tries to write to your real database as a logged-out stranger,
// using only the public key that every visitor can see. Changes nothing.
process.loadEnvFile(".env.local");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const nobody = "00000000-0000-0000-0000-000000000000";
let failed = 0;

async function call(method, path, body) {
  const response = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: { apikey: key, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  return { status: response.status, data: await response.json().catch(() => null) };
}

// 42501 = Postgres "permission denied"
async function refused(label, method, path, body) {
  const { status, data } = await call(method, path, body);
  const ok = data?.code === "42501";
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${ok ? "" : `  ->  got ${status}`}`);
}

await refused("Cannot add a note", "POST", "guide_notes", { title: "x" });
await refused("Cannot publish a note", "PATCH", `guide_notes?id=eq.${nobody}`, { status: "published" });
await refused("Cannot delete a note", "DELETE", `guide_notes?id=eq.${nobody}`);
await refused("Cannot add a series", "POST", "series", { title: "x" });
await refused("Cannot post a request", "POST", "series_requests", { title: "xx", format: "Bug" });
await refused("Cannot change a request status", "PATCH", `series_requests?id=eq.${nobody}`, { status: "Done" });
await refused("Cannot see who posted requests", "GET", "series_requests?select=user_id");
await refused("Cannot read profiles", "GET", "profiles?select=id,role");
await refused("Cannot read votes", "GET", "note_votes?select=user_id");
await refused("Cannot use a simulator check", "POST", "rpc/consume_ai_check", {});

// Published notes and checklists are only served by the website, chapter by chapter
await refused("Cannot read notes directly", "GET", "guide_notes?select=id");
await refused("Cannot read checklists directly", "GET", "series?select=year_one_two_checklist");

console.log(failed ? `\n${failed} check(s) failed.` : "\nThe public key cannot change anything or read notes.");
process.exitCode = failed ? 1 : 0;
