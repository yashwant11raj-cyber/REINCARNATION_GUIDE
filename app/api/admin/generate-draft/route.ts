import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin";
import { buildPrompt, cleanDrafts, draftSchema, MAX_RAW_NOTES } from "@/lib/draft";
import { GeminiError, generateJson } from "@/lib/gemini";
import { fromOtherSite } from "@/lib/http";
import { cleanText, readJson } from "@/lib/input";
import { isChapter, isFormat } from "@/lib/shield";

export const maxDuration = 60;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  // Refuse requests sent by other websites
  if (fromOtherSite(request)) return fail("Forbidden", 403);

  const { supabase, status } = await getAdmin();
  if (status !== 200) return fail("Admins only", status);

  const body = await readJson(request, 100_000);
  const { seriesId, format, maxChapter } = body ?? {};
  const rawNotes = cleanText(body?.rawNotes);
  if (typeof seriesId !== "string" || !isFormat(format) || !isChapter(maxChapter)) {
    return fail("Choose a series, format and max chapter.", 400);
  }
  if (rawNotes.length < 30 || rawNotes.length > MAX_RAW_NOTES) {
    return fail(`Raw notes must be 30 to ${MAX_RAW_NOTES} characters.`, 400);
  }

  const { data: series } = await supabase
    .from("series")
    .select("title, format_list")
    .eq("id", seriesId)
    .maybeSingle();
  if (!series?.format_list.includes(format)) return fail("That series does not have that format.", 400);

  try {
    const { system, user } = buildPrompt({ series: series.title, format, maxChapter, rawNotes });
    const { notes, rejected, notices } = cleanDrafts(await generateJson(system, user, draftSchema), maxChapter);
    if (notes.length) {
      const { error } = await supabase.from("guide_notes").insert(
        // status is set here, never taken from the model or the browser
        notes.map((note) => ({ ...note, series_id: seriesId, source_format: format, status: "draft" })),
      );
      if (error) {
        console.error(error);
        return fail("Could not save the drafts.", 500);
      }
    }
    return NextResponse.json({ saved: notes.length, rejected, notices });
  } catch (error) {
    if (error instanceof GeminiError) return fail(error.message, error.status);
    console.error(error);
    return fail("Something went wrong. See the terminal.", 500);
  }
}
