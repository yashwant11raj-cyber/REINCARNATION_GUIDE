import { NextResponse } from "next/server";
import { readJson } from "@/lib/input";
import { parseReading, shieldChecklist } from "@/lib/shield";
import { createClient } from "@/lib/supabase/server";

// Filtered on the server, so locked entries are never sent to the page.
export async function POST(request: Request) {
  const body = await readJson(request);
  const slug = typeof body?.slug === "string" ? body.slug : "";
  const position = parseReading(body?.reading)[slug];
  if (!position) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("series")
    .select("year_one_two_checklist")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not load checklist" }, { status: 500 });
  }
  return NextResponse.json(shieldChecklist(data?.year_one_two_checklist, position));
}
