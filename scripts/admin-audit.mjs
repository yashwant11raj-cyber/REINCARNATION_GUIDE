// Checks that a logged-out visitor cannot reach the admin tools.
// Needs "npm run dev" running in another window.
const base = process.argv[2] ?? "http://localhost:3000";
let failed = 0;
const check = (label, ok, got) => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${ok ? "" : `  ->  got ${got}`}`);
};

const post = (headers) =>
  fetch(`${base}/api/admin/generate-draft`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({ seriesId: "x", format: "Manga", maxChapter: 1, rawNotes: "x".repeat(40) }),
  });

const page = await fetch(`${base}/admin`, { redirect: "manual" });
const location = page.headers.get("location") ?? "";
check("Logged out: /admin redirects to home", page.status === 307 && new URL(location, base).pathname === "/",
  `${page.status} ${location}`);
const api = await post({});
check("Logged out: draft API refuses", api.status === 401, api.status);
const foreign = await post({ Origin: "https://evil.example" });
check("Other websites: draft API refuses", foreign.status === 403, foreign.status);

console.log(failed ? `\n${failed} check(s) failed.` : "\nAdmin tools are locked.");
process.exitCode = failed ? 1 : 0;
