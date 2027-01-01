// Roadmap 8.1: looks for secret keys in the browser files and in Git history.
// Run "npm run build" first. It never prints a key.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

process.loadEnvFile(".env.local");
let failed = 0;
const check = (label, ok) => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
};
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 200 * 1024 * 1024 });

const gemini = process.env.GEMINI_API_KEY ?? "";
const patterns = [/AIza[0-9A-Za-z_-]{35}/, /AQ\.[0-9A-Za-z_-]{30,}/, /sb_secret_[0-9A-Za-z_-]{16,}/, /GOCSPX-[0-9A-Za-z_-]{20,}/];
const secret = process.env.SUPABASE_SECRET_KEY ?? "";
const leaks = (text) =>
  [gemini, secret].some((value) => value && text.includes(value)) || patterns.some((pattern) => pattern.test(text));

check("Gemini key is set in .env.local", gemini.length > 10);
check("Supabase secret key is set in .env.local", secret.startsWith("sb_secret_"));
check(
  "No secret is named NEXT_PUBLIC_",
  !Object.entries(process.env).some(
    ([name, value]) => name.startsWith("NEXT_PUBLIC_") && (/SECRET|GEMINI|SERVICE_ROLE/.test(name) || leaks(value)),
  ),
);
check(".env.local is not tracked by Git", git("ls-files", ".env.local").trim() === "");
check("No key in any commit", !leaks(git("log", "--all", "-p")));
check(
  "No key in tracked files",
  !git("ls-files").split("\n").some((file) => file && existsSync(file) && leaks(readFileSync(file, "utf8"))),
);

if (!existsSync(".next/static")) {
  check('Browser files exist (run "npm run build" first)', false);
} else {
  const files = readdirSync(".next/static", { recursive: true, withFileTypes: true }).filter((item) => item.isFile());
  check(
    `No key in the ${files.length} files sent to browsers`,
    !files.some((item) => leaks(readFileSync(join(item.parentPath, item.name), "utf8"))),
  );
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nNo keys exposed.");
process.exitCode = failed ? 1 : 0;
