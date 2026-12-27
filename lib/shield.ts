// The spoiler rules. Pure functions, so they can be tested on their own.
import type { Checklist, Format, NoteRow, VisibleNote } from "./types";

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

  const { update_chapter, updated_intel, citations, ...note } = row;
  const unlocked =
    update_chapter !== null && updated_intel !== null && position.chapter >= update_chapter;

  return {
    ...note,
    prerequisites: stringList(note.prerequisites),
    steps: stringList(note.steps),
    citations: visibleCitations(citations, position.chapter),
    intel: unlocked ? { chapter: update_chapter, text: updated_intel } : null,
  };
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

/**
 * Citations are written as "Ch. 20: found it; Ch. 61: tested it" (or "Ch. 20, 34, 61").
 * An entry is shown only once the reader has passed every number in it.
 * Entries with no number are never shown.
 */
export function visibleCitations(citations: string | null, chapter: number): string[] {
  return (citations ?? "")
    .split(/[;\n]/)
    .flatMap((entry) =>
      /^\s*(ch(apters?)?\.?\s*)?\d+(\.\d+)?(\s*,\s*(ch\.?\s*)?\d+(\.\d+)?)+\s*$/i.test(entry)
        ? entry.split(",").map((part) => `Ch. ${part.match(/\d+(\.\d+)?/)![0]}`)
        : [entry.trim()],
    )
    .filter((entry) => {
      const numbers = entry.match(/\d+(\.\d+)?/g);
      return numbers !== null && Math.max(...numbers.map(Number)) <= chapter;
    });
}

/** The Year 1–2 checklist, cut down to the reader's format and chapter. */
export function shieldChecklist(raw: unknown, position: Position): Checklist {
  const source = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const phase = (value: unknown) =>
    (Array.isArray(value) ? value : []).flatMap((item) => {
      const { text, source_format, min_chapter } = (item ?? {}) as Record<string, unknown>;
      // Anything incomplete stays hidden
      return typeof text === "string" &&
        source_format === position.format &&
        isChapter(min_chapter) &&
        min_chapter <= position.chapter
        ? [{ text, chapter: min_chapter }]
        : [];
    });

  return {
    month_1: phase(source.month_1),
    months_2_12: phase(source.months_2_12),
    year_2: phase(source.year_2),
  };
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
