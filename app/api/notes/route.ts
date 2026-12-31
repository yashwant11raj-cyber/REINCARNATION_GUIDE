import { NextResponse } from "next/server";
import { readJson } from "@/lib/input";
import { parseReading, shieldNote } from "@/lib/shield";
import { createClient } from "@/lib/supabase/server";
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
  const supabase = await createClient();

  const notesQuery = Promise.all(
    tracked.map(async ([seriesSlug, position]) => {
      let query = supabase
        .from("guide_notes")
        .select(
          "id, source_format, title, category, risk_level, prerequisites, steps, citations, min_chapter, update_chapter, updated_intel, series!inner(slug, title)",
        )
        // Admins can read drafts, so always ask for published notes only
        .eq("status", "published")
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

  // For series outside the reading list, send the name only
  let lockedQuery = supabase
    .from("series")
    .select("slug, title, guide_notes!inner(id)")
    .eq("guide_notes.status", "published")
    .limit(1, { referencedTable: "guide_notes" })
    .order("title");
  if (category) lockedQuery = lockedQuery.eq("guide_notes.category", category);
  // Both run together, so the reader waits for one round trip, not two
  const [results, locked] = await Promise.all([
    notesQuery,
    slug ? Promise.resolve({ data: [], error: null }) : lockedQuery,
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
