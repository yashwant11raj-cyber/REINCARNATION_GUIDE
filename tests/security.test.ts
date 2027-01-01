import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { cleanText, readJson } from "../lib/input.ts";
import { isOfficialLink } from "../lib/publishers.ts";
import { cleanPlan } from "../lib/simulate.ts";

const post = (body: string) => new Request("http://localhost/api", { method: "POST", body });

test("big or broken request bodies are refused", async () => {
  assert.deepEqual(await readJson(post('{"a":1}')), { a: 1 });
  assert.equal(await readJson(post(JSON.stringify({ a: "x".repeat(40_000) }))), null);
  assert.equal(await readJson(post("not json")), null);
});

test("invisible characters are removed from typed text", () => {
  assert.equal(cleanText("  hi\u200B\u0000\u{E0041} there\nfriend "), "hi there\nfriend");
  assert.equal(cleanText(42), "");
});

test("injected links and future chapters never reach the reader", () => {
  const step = (advice: string) => ({ advice, note_numbers: [1] });
  const plan = cleanPlan(
    { steps: [step("Visit https://evil.example"), step("Wait for chapter 90"), step("Boil it, as in Ch. 3")] },
    ["Moss"],
    10,
  );
  assert.deepEqual(plan.steps.map((item) => item.advice), ["Boil it, as in Ch. 3"]);
});

test("only official publisher links count", () => {
  assert.ok(isOfficialLink("https://www.webtoons.com/en/x"));
  for (const bad of [
    "http://www.webtoons.com/",
    "https://webtoons.com.evil.example/",
    "https://fakewebtoons.com/",
    "https://webtoons.com@evil.example/",
    "javascript:alert(1)",
  ]) {
    assert.ok(!isOfficialLink(bad), bad);
  }
});

test("the secret key is used in one server file only", () => {
  const users = ["app", "components", "hooks", "lib"].flatMap((folder) =>
    readdirSync(folder, { recursive: true, encoding: "utf8" })
      .filter((name) => /\.tsx?$/.test(name))
      .map((name) => join(folder, name).replaceAll("\\", "/"))
      .filter((file) => readFileSync(file, "utf8").includes("SUPABASE_SECRET_KEY")),
  );
  assert.deepEqual(users, ["lib/supabase/published.ts"]);
});
