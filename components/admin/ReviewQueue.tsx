"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AdminNote } from "@/lib/types";
import type { AdminSeries } from "./AdminDashboard";
import { primary, secondary } from "./fields";
import NoteEditor from "./NoteEditor";

export default function ReviewQueue({ series, version }: { series: AdminSeries[]; version: number }) {
  const supabase = useMemo(() => createClient(), []);
  const [status, setStatus] = useState<AdminNote["status"]>("draft");
  const [result, setResult] = useState<{ status: string; notes: AdminNote[] }>();
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("guide_notes")
      .select(
        "id, series_id, source_format, title, category, risk_level, prerequisites, steps, citations, min_chapter, update_chapter, updated_intel, status",
      )
      .eq("status", status)
      .order("created_at", { ascending: false })
      .limit(50);
    setError(error?.message ?? "");
    setResult({ status, notes: (data ?? []) as AdminNote[] });
  }, [supabase, status]);

  useEffect(() => {
    // State is only set after the database replies
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load, version]);

  const notes = result?.status === status ? result.notes : undefined;

  return (
    <section className="mt-8">
      <h2 className="font-display text-2xl font-bold">Review queue</h2>
      <div role="group" aria-label="Which notes" className="mt-3 flex gap-2">
        {(["draft", "published"] as const).map((option) => (
          <button key={option} type="button" aria-pressed={status === option}
            onClick={() => setStatus(option)} className={status === option ? primary : secondary}>
            {option === "draft" ? "Drafts" : "Published"}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3">{error}</p>}
      {!notes && <p className="mt-3 text-muted">Loading…</p>}
      {notes?.length === 0 && <p className="mt-3 text-muted">Nothing here.</p>}
      <div className="mt-3 space-y-3">
        {notes?.map((note) => (
          <NoteEditor
            key={note.id}
            note={note}
            series={series.find((item) => item.id === note.series_id)}
            onChanged={load}
          />
        ))}
      </div>
    </section>
  );
}
