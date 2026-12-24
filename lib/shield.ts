// The spoiler rules. Pure functions, so they can be tested on their own.
import type { Format, NoteRow, VisibleNote } from "./types";

export const FORMATS: readonly Format[] = ["Manga", "Manhwa", "Web Novel"];
export const MAX_TRACKED = 50;

export type Position = { format: Format; chapter: number };
export type Reading = Record<string, Position>;

export function isChapter(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function isFormat(value: unknown): value is Format {
  return FORMATS.includes(value as Format);
}

/** Returns what this reader may see of a note, or null if it must stay hidden. */
export function shieldNote(row: NoteRow, position: Position): VisibleNote | null {
  if (row.source_format !== position.format) return null;
  if (row.min_chapter > position.chapter) return null;

  const { update_chapter, updated_intel, ...note } = row;
  const unlocked =
    update_chapter !== null && updated_intel !== null && position.chapter >= update_chapter;

  return { ...note, intel: unlocked ? { chapter: update_chapter, text: updated_intel } : null };
}

/** Accepts only well-formed entries from untrusted input. */
export function parseReading(input: unknown): Reading {
  if (typeof input !== "object" || input === null) return {};
  const entries: [string, Position][] = [];
  for (const [slug, value] of Object.entries(input)) {
    const { format, chapter } = (value ?? {}) as Partial<Position>;
    if (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && isFormat(format) && isChapter(chapter)) {
      entries.push([slug, { format, chapter }]);
    }
  }
  return Object.fromEntries(entries.slice(0, MAX_TRACKED));
}
