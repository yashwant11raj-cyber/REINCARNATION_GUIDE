// Spoiler leak audit against your real database.
// Needs supabase/04_seed_test_data.sql and 06_phase4_test_data.sql, and "npm run dev" running in another window.
const base = process.argv[2] ?? "http://localhost:3000";
const forest = "test-demon-forest";
const alchemist = "test-slow-alchemist";

async function ask(body, route = "notes") {
  const res = await fetch(`${base}/api/${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: check the "npm run dev" window`);
  return res.json();
}

let failed = 0;
function check(label, ok, got) {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${ok ? "" : `  ->  got ${JSON.stringify(got)}`}`);
}

const codes = (data) => data.notes.map((n) => n.title.split(" ")[0]).sort().join(",");

async function series(format, chapter, expected, intel) {
  const data = await ask({ slug: forest, reading: { [forest]: { format, chapter } } });
  const name = `${format} ch.${chapter}`;
  check(`${name} shows [${expected}]`, codes(data) === expected, codes(data));
  const leaked = JSON.stringify(data).includes("INTEL-50");
  check(`${name} updated intel ${intel ? "shown" : "hidden"}`, leaked === intel, leaked);
}

async function checklist(format, chapter, expected) {
  const data = await ask({ slug: forest, reading: { [forest]: { format, chapter } } }, "checklist");
  const got = (JSON.stringify(data).match(/LIST-\w+/g) ?? []).sort().join(",");
  check(`Checklist ${format} ch.${chapter} shows [${expected}]`, got === expected, got);
}

async function citations(chapter, shown) {
  const data = await ask({ slug: forest, reading: { [forest]: { format: "Manhwa", chapter } } });
  const got = JSON.stringify(data).includes("CITE-90");
  check(`Manhwa ch.${chapter} later citation ${shown ? "shown" : "hidden"}`, got === shown, got);
}

try {
  await checklist("Manhwa", 0, "");
  await checklist("Manhwa", 14, "LIST-1");
  await checklist("Manhwa", 40, "LIST-1,LIST-15,LIST-40");
  await checklist("Manhwa", 120, "LIST-1,LIST-120,LIST-15,LIST-40");
  await checklist("Web Novel", 500, "LIST-WN2");
  await citations(89, false);
  await citations(90, true);
  await series("Manhwa", 0, "", false);
  await series("Manhwa", 19, "MH-1", false);
  await series("Manhwa", 49, "MH-1,MH-20", false);
  await series("Manhwa", 50, "MH-1,MH-20", true);
  await series("Manhwa", 100, "MH-1,MH-100,MH-20", true);
  await series("Web Novel", 199, "WN-5", false);
  await series("Web Novel", 200, "WN-200,WN-5", false);

  const fresh = await ask({ reading: {} });
  check("Explorer, empty list: no notes at all", fresh.notes.length === 0, codes(fresh));
  check("Explorer, empty list: both test series locked",
    [forest, alchemist].every((s) => fresh.locked.some((l) => l.slug === s)), fresh.locked);
  check("Locked entries carry no note text",
    fresh.locked.every((l) => Object.keys(l).sort().join() === "slug,title"), fresh.locked);

  const tagged = await ask({
    category: "Alchemy & Cooking",
    reading: { [alchemist]: { format: "Manga", chapter: 10 } },
  });
  check("Explorer, Alchemy tag: only MG-3 unlocked", codes(tagged) === "MG-3", codes(tagged));
  check("Explorer, Alchemy tag: other series locked",
    tagged.locked.some((l) => l.slug === forest), tagged.locked);
} catch (error) {
  check("Could reach the app", false, error.cause?.code ?? error.message);
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nNo spoiler leaks found.");
process.exitCode = failed ? 1 : 0;
