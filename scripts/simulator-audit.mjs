// Checks that the simulator refuses logged-out visitors and other websites.
// Needs "npm run dev" running in another window. Uses none of your daily checks.
const base = process.argv[2] ?? "http://localhost:3000";
let failed = 0;
const check = (label, ok, got) => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${ok ? "" : `  ->  got ${got}`}`);
};
const post = (headers) =>
  fetch(`${base}/api/simulator`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({ slug: "test-demon-forest", reading: {}, scenario: "x".repeat(20) }),
  });

const anonymous = await post({});
check("Logged out: simulator refuses", anonymous.status === 401, anonymous.status);
const foreign = await post({ Origin: "https://evil.example" });
check("Other websites: simulator refuses", foreign.status === 403, foreign.status);

console.log(failed ? `\n${failed} check(s) failed.` : "\nSimulator is locked.");
process.exitCode = failed ? 1 : 0;
