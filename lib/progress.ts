// The reading list kept in the browser. Each format remembers its own chapter,
// so switching from Manhwa to Web Novel never carries a chapter number across.
import { isChapter, isFormat, type Reading } from "./shield.ts";
import type { Format } from "./types";

export type SeriesProgress = {
  format: Format; // the format being read now
  chapters: Partial<Record<Format, number>>;
};
export type Progress = Record<string, SeriesProgress>;

export function parseProgress(raw: string | null): Progress {
  try {
    const data: unknown = JSON.parse(raw ?? "{}");
    if (typeof data !== "object" || data === null) return {};
    const result: Progress = {};
    for (const [slug, value] of Object.entries(data)) {
      const { format, chapters } = (value ?? {}) as Partial<SeriesProgress>;
      if (!isFormat(format) || !isChapter(chapters?.[format])) continue;
      result[slug] = { format, chapters };
    }
    return result;
  } catch {
    return {};
  }
}

/** Only the active format and chapter of each series. */
export function toReading(progress: Progress): Reading {
  return Object.fromEntries(
    Object.entries(progress).map(([slug, { format, chapters }]) => [
      slug,
      { format, chapter: chapters[format] ?? 0 },
    ]),
  );
}
