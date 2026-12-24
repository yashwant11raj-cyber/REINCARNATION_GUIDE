import assert from "node:assert/strict";
import { test } from "node:test";
import { parseProgress, toReading } from "../lib/progress.ts";
import { parseReading, shieldNote } from "../lib/shield.ts";
import type { NoteRow } from "../lib/types";

const note: NoteRow = {
  id: "1",
  source_format: "Manhwa",
  title: "Trick",
  category: "Magic Mechanics",
  risk_level: "Safe",
  steps: [],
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
