// The ONLY place that uses the Supabase secret key. That key skips all database rules,
// so nothing here hands out the client: callers get a few fixed, read-only queries.
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./config";

const NOTE_COLUMNS =
  "id, source_format, title, category, risk_level, prerequisites, steps, citations, min_chapter, update_chapter, updated_intel, series!inner(slug, title)";

function secretClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY is missing in .env.local");
  return createClient(supabaseUrl!, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Published notes only. Drafts are filtered out here, so no caller can forget to. */
export function publishedNotes() {
  return secretClient().from("guide_notes").select(NOTE_COLUMNS).eq("status", "published");
}

/** Names of series that have published notes. No note text. */
export function seriesWithNotes(category?: string) {
  let query = secretClient()
    .from("series")
    .select("slug, title, guide_notes!inner(id)")
    .eq("guide_notes.status", "published")
    .limit(1, { referencedTable: "guide_notes" })
    .order("title");
  if (category) query = query.eq("guide_notes.category", category);
  return query;
}

/** The raw checklist. Always pass it through shieldChecklist before sending it on. */
export function rawChecklist(slug: string) {
  return secretClient().from("series").select("year_one_two_checklist").eq("slug", slug).maybeSingle();
}
