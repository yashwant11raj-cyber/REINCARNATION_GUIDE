// Roadmap 8.4: no stored pictures, and read links only to official publishers.
import { execFileSync } from "node:child_process";
import { isOfficialLink } from "../lib/publishers.ts";

process.loadEnvFile(".env.local");
let failed = 0;
const check = (label, ok, details = []) => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
  for (const line of ok ? [] : details) console.log(`      ${line}`);
};

const images = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" })
  .split("\n")
  .filter((file) => /\.(png|jpe?g|gif|webp|avif|bmp|svg|ico)$/i.test(file));
check("No picture files in the project", images.length === 0, images);

const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const response = await fetch(
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/series?select=slug,official_links`,
  { headers: { apikey: key } },
);
if (!response.ok) {
  check(`Read the series list (status ${response.status})`, false);
} else {
  const series = await response.json();
  const bad = series.flatMap((item) =>
    (Array.isArray(item.official_links) ? item.official_links : [])
      .filter((link) => !isOfficialLink(link?.url))
      .map((link) => `${item.slug}: ${link?.url}`),
  );
  check(`Read links of ${series.length} series are on the official list`, bad.length === 0, bad);
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nContent checks passed.");
process.exitCode = failed ? 1 : 0;
