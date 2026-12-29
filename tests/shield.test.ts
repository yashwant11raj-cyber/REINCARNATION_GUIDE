import assert from "node:assert/strict";
import { test } from "node:test";
import { parseProgress, toReading } from "../lib/progress.ts";
import { safeNext } from "../lib/redirect.ts";
import { applyVote } from "../lib/votes.ts";
import { parseReading, shieldChecklist, shieldNote, visibleCitations } from "../lib/shield.ts";
import type { NoteRow } from "../lib/types";

const note: NoteRow = {
  id: "1",
  source_format: "Manhwa",
  title: "Trick",
  category: "Magic Mechanics",
  risk_level: "Safe",
  prerequisites: ["Jar"],
  steps: [],
  citations: "Ch. 20: found; Ch. 80: the king betrays you",
  min_chapter: 20,
  update_chapter: 50,
  updated_intel: "It was a lie",
  series: { slug: "a", title: "A" },
};

test("hidden before its chapter, visible from it", () => {
  assert.equal(shieldNote(note, { format: "Manhwa", chapter: 19.5 }), null);
  assert.ok(shieldNote(note, { format: "Manhwa", chapter: 20 }));
});

test("hidden in any other format", () => {
  assert.equal(shieldNote(note, { format: "Web Novel", chapter: 999 }), null);
});

test("retcon text is absent until update_chapter", () => {
  const before = shieldNote(note, { format: "Manhwa", chapter: 49 });
  assert.equal(before?.intel, null);
  assert.ok(!JSON.stringify(before).includes("lie"));
  assert.ok(!JSON.stringify(before).includes("50"));
  const after = shieldNote(note, { format: "Manhwa", chapter: 50 });
  assert.equal(after?.intel?.text, "It was a lie");
});

test("each format keeps its own chapter", () => {
  const saved = JSON.stringify({ a: { format: "Web Novel", chapters: { Manhwa: 145 } } });
  assert.deepEqual(parseProgress(saved), {}); // no Web Novel chapter chosen yet
  const both = JSON.stringify({ a: { format: "Web Novel", chapters: { Manhwa: 145, "Web Novel": 3 } } });
  assert.deepEqual(toReading(parseProgress(both)), { a: { format: "Web Novel", chapter: 3 } });
});

test("bad input is ignored", () => {
  assert.deepEqual(parseProgress("not json"), {});
  assert.deepEqual(parseReading({ a: { format: "Anime", chapter: 1 } }), {});
  assert.deepEqual(parseReading({ a: { format: "Manga", chapter: "9999" } }), {});
  assert.deepEqual(parseReading({ a: { format: "Manga", chapter: -1 } }), {});
});

test("citations never reach past the reader", () => {
  assert.deepEqual(shieldNote(note, { format: "Manhwa", chapter: 50 })?.citations, ["Ch. 20: found"]);
  assert.deepEqual(visibleCitations("Ch. 20, 34, 61", 40), ["Ch. 20", "Ch. 34"]);
  assert.deepEqual(visibleCitations("Ch. 20-90", 40), []);
  assert.deepEqual(visibleCitations("the villain is the guild master", 999), []);
  assert.deepEqual(visibleCitations(null, 10), []);
});

test("checklist is filtered by format and chapter", () => {
  const raw = {
    month_1: [
      { text: "now", source_format: "Manhwa", min_chapter: 5 },
      { text: "later", source_format: "Manhwa", min_chapter: 90 },
      { text: "novel", source_format: "Web Novel", min_chapter: 1 },
      { text: "no chapter", source_format: "Manhwa" },
      null,
    ],
  };
  assert.deepEqual(shieldChecklist(raw, { format: "Manhwa", chapter: 10 }), {
    month_1: [{ text: "now", chapter: 5 }],
    months_2_12: [],
    year_2: [],
  });
  assert.deepEqual(shieldChecklist(null, { format: "Manga", chapter: 10 }).year_2, []);
});

test("login can only return to this site", () => {
  assert.equal(safeNext("/series/a"), "/series/a");
  for (const bad of ["https://evil.com", "//evil.com", "/\\evil.com", "/\t/evil.com", "evil", null]) {
    assert.equal(safeNext(bad), "/", String(bad));
  }
});

test("a vote can be added, moved and removed", () => {
  const start = { lifesaver: 2, gamble: 1 };
  const added = applyVote(start, "lifesaver");
  assert.deepEqual(added, { lifesaver: 3, gamble: 1, mine: "lifesaver" });
  const moved = applyVote(added, "gamble");
  assert.deepEqual(moved, { lifesaver: 2, gamble: 2, mine: "gamble" });
  assert.deepEqual(applyVote(moved, "gamble"), { lifesaver: 2, gamble: 1, mine: undefined });
});
