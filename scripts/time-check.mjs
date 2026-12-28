// Measures where the waiting happens. Prints only times, so it is safe to share.
// Run with the app running:  node --env-file=.env.local scripts/time-check.mjs
const base = process.argv[2] ?? "http://localhost:3000";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const slug = "test-demon-forest";

async function time(label, target, options) {
  const results = [];
  for (let i = 0; i < 3; i++) {
    const start = performance.now();
    try {
      const response = await fetch(target, options);
      await response.arrayBuffer();
      const ms = `${Math.round(performance.now() - start)} ms`;
      results.push(response.ok ? ms : `${ms} (HTTP ${response.status})`);
    } catch (error) {
      results.push(error.cause?.code ?? "failed");
    }
  }
  console.log(`${label.padEnd(22)} ${results.join("   ")}`);
}

console.log("Three tries each. The first can be slow while the app compiles.\n");
await time("Supabase direct", `${url}/rest/v1/series?select=id&limit=1`, { headers: { apikey: key } });
await time("Home page", `${base}/`);
await time("Community page", `${base}/community`);
await time("Series page", `${base}/series/${slug}`);
await time("Notes API", `${base}/api/notes`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ slug, reading: { [slug]: { format: "Manhwa", chapter: 60 } } }),
});
