import { NextResponse } from "next/server";
import { readJson } from "@/lib/input";
import { parseReading, shieldNote } from "@/lib/shield";
import { publishedNotes, seriesWithNotes } from "@/lib/supabase/published";
import { CATEGORIES, type Category, type NoteRow } from "@/lib/types";

// Filtering happens here, on the server, so hidden text never reaches the page.
export async function POST(request: Request) {
  const body = await readJson(request);
  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const reading = parseReading(body.reading);
  const slug = typeof body.slug === "string" ? body.slug : undefined;
  const category = CATEGORIES.includes(body.category) ? (body.category as Category) : undefined;
  const tracked = Object.entries(reading).filter(([key]) => !slug || key === slug);
  const notesQuery = Promise.all(
    tracked.map(async ([seriesSlug, position]) => {
      let query = publishedNotes()
        .eq("series.slug", seriesSlug)
        .eq("source_format", position.format)
        .lte("min_chapter", position.chapter)
        .order("min_chapter");
      if (category) query = query.eq("category", category);

      const { data, error } = await query;
      const rows = (data ?? []) as unknown as NoteRow[];
      return { error, notes: rows.flatMap((row) => shieldNote(row, position) ?? []) };
    }),
  );

  // Both run together, so the reader waits for one round trip, not two
  const [results, locked] = await Promise.all([
    notesQuery,
    // For series outside the reading list, send the name only
    slug ? Promise.resolve({ data: [], error: null }) : seriesWithNotes(category),
  ]);

  if (locked.error || results.some((result) => result.error)) {
    console.error(locked.error ?? results.find((result) => result.error)?.error);
    return NextResponse.json({ error: "Could not load notes" }, { status: 500 });
  }

  return NextResponse.json({
    notes: results.flatMap((result) => result.notes),
    locked: (locked.data ?? [])
      .filter((series) => !Object.hasOwn(reading, series.slug))
      .map(({ slug, title }) => ({ slug, title })),
  });
}
