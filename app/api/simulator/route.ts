import { NextResponse } from "next/server";
import { generateJson, GeminiError } from "@/lib/gemini";
import { fromOtherSite } from "@/lib/http";
import { cleanText, readJson } from "@/lib/input";
import { parseReading, shieldChecklist, shieldNote } from "@/lib/shield";
import { buildSimulation, cleanPlan, DAILY_LIMIT, MAX_NOTES, MAX_SCENARIO, MIN_SCENARIO, planSchema } from "@/lib/simulate";
import { createClient } from "@/lib/supabase/server";
import { PHASES, type NoteRow } from "@/lib/types";

export const maxDuration = 60;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  if (fromOtherSite(request)) return fail("Forbidden", 403);

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return fail("Log in to use the simulator.", 401);

  const body = await readJson(request);
  const slug = typeof body?.slug === "string" ? body.slug : "";
  const position = parseReading(body?.reading)[slug];
  const scenario = cleanText(body?.scenario);
  if (!position) return fail("Set your format and chapter first.", 400);
  if (scenario.length < MIN_SCENARIO || scenario.length > MAX_SCENARIO) {
    return fail(`Describe your situation in ${MIN_SCENARIO} to ${MAX_SCENARIO} characters.`, 400);
  }

  const [series, rows] = await Promise.all([
    supabase.from("series").select("year_one_two_checklist").eq("slug", slug).maybeSingle(),
    supabase
      .from("guide_notes")
      .select(
        "id, source_format, title, category, risk_level, prerequisites, steps, citations, min_chapter, update_chapter, updated_intel, series!inner(slug, title)",
      )
      .eq("status", "published")
      .eq("series.slug", slug)
      .eq("source_format", position.format)
      .lte("min_chapter", position.chapter)
      .order("min_chapter", { ascending: false })
      .limit(MAX_NOTES),
  ]);
  if (series.error || rows.error) {
    console.error(series.error ?? rows.error);
    return fail("Could not load the notes.", 500);
  }

  const notes = ((rows.data ?? []) as unknown as NoteRow[]).flatMap((row) => shieldNote(row, position) ?? []);
  // Nothing below this point runs, or is counted, without notes to work from
  if (!notes.length) return fail("No notes are unlocked at your chapter yet.", 400);
  if (!process.env.GEMINI_API_KEY) return fail("The simulator is not set up.", 500);

  // Counted before calling Gemini, so parallel requests cannot get past the limit
  const { data: allowed, error } = await supabase.rpc("consume_ai_check");
  if (error) {
    console.error(error);
    return fail("Could not check your daily limit.", 500);
  }
  if (!allowed) return fail(`Daily limit reached (${DAILY_LIMIT}/${DAILY_LIMIT}).`, 429);

  const list = shieldChecklist(series.data?.year_one_two_checklist, position);
  const checklist = PHASES.flatMap((phase) => list[phase.key].map((item) => item.text));

  try {
    const { system, user } = buildSimulation(notes, checklist, scenario);
    const raw = await generateJson(system, user, planSchema);
    return NextResponse.json(cleanPlan(raw, notes.map((note) => note.title), position.chapter));
  } catch (error) {
    if (!(error instanceof GeminiError)) console.error(error);
    const message = error instanceof GeminiError ? error.message : "Something went wrong.";
    return fail(`${message} This attempt still counted.`, 502);
  }
}
