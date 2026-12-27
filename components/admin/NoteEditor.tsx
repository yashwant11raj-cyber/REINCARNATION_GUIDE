"use client";

import { useState } from "react";
import { noteWarnings, toLines } from "@/lib/draft";
import { createClient } from "@/lib/supabase/client";
import { CATEGORIES, RISK_LEVELS, type AdminNote, type Category, type Format, type RiskLevel } from "@/lib/types";
import type { AdminSeries } from "./AdminDashboard";
import { field, label, primary, secondary } from "./fields";

type Props = { note: AdminNote; series?: AdminSeries; onChanged: () => Promise<void> };

export default function NoteEditor({ note, series, onChanged }: Props) {
  const [form, setForm] = useState({
    source_format: note.source_format,
    title: note.title,
    category: note.category,
    risk_level: note.risk_level,
    min_chapter: String(note.min_chapter),
    update_chapter: note.update_chapter === null ? "" : String(note.update_chapter),
    updated_intel: note.updated_intel ?? "",
    prerequisites: note.prerequisites.join("\n"),
    steps: note.steps.join("\n"),
    citations: note.citations ?? "",
  });
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const set = (key: keyof typeof form) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((current) => ({ ...current, [key]: event.target.value }));
      setVerified(false); // an edit needs checking again
      setMessage("");
    };

  const values = {
    source_format: form.source_format as Format,
    title: form.title.trim(),
    category: form.category as Category,
    risk_level: form.risk_level as RiskLevel,
    min_chapter: form.min_chapter === "" ? NaN : Number(form.min_chapter),
    update_chapter: form.update_chapter === "" ? null : Number(form.update_chapter),
    updated_intel: form.updated_intel.trim() || null,
    prerequisites: toLines(form.prerequisites),
    steps: toLines(form.steps),
    citations: form.citations.trim() || null,
  };

  function problem() {
    if (!values.title) return "Title is empty.";
    if (!(values.min_chapter >= 0)) return "First chapter is missing.";
    if ((values.update_chapter === null) !== (values.updated_intel === null)) {
      return "Fill both Update chapter and Updated Intel, or neither.";
    }
    if (values.update_chapter !== null && !(values.update_chapter >= values.min_chapter)) {
      return "Update chapter cannot be before the first chapter.";
    }
    return "";
  }

  async function run(action: () => PromiseLike<{ error: { message: string } | null; data: unknown[] | null }>) {
    setBusy(true);
    const { error, data } = await action();
    // Row Level Security returns no rows, not an error, when it refuses
    if (error || !data?.length) setMessage(error?.message ?? "Nothing changed. Log in as admin again.");
    else {
      setMessage("Saved.");
      await onChanged();
    }
    setBusy(false);
  }

  function save(status: AdminNote["status"]) {
    const found = problem();
    if (found) return setMessage(found);
    run(() => createClient().from("guide_notes").update({ ...values, status }).eq("id", note.id).select("id"));
  }

  function remove() {
    if (!window.confirm(`Delete "${note.title}" for good? Its votes are deleted too.`)) return;
    run(() => createClient().from("guide_notes").delete().eq("id", note.id).select("id"));
  }

  const warnings = noteWarnings(values);

  return (
    <details className="rounded-lg border border-line bg-surface p-4">
      <summary className="cursor-pointer font-semibold break-words">
        {note.title}
        <span className="block text-xs font-normal text-muted">
          {series?.title} · {note.source_format} Ch. {note.min_chapter}
        </span>
      </summary>
      <div className="mt-4 space-y-3">
        <label className={label}>
          Title
          <input className={field} value={form.title} onChange={set("title")} />
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className={label}>
            Format
            <select className={field} value={form.source_format} onChange={set("source_format")}>
              {(series?.format_list ?? [note.source_format]).map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className={label}>
            Category
            <select className={field} value={form.category} onChange={set("category")}>
              {CATEGORIES.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className={label}>
            Risk
            <select className={field} value={form.risk_level} onChange={set("risk_level")}>
              {RISK_LEVELS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>
        <label className={label}>
          Prerequisites and ingredients (one per line)
          <textarea className={field} rows={3} value={form.prerequisites} onChange={set("prerequisites")} />
        </label>
        <label className={label}>
          Steps (one per line)
          <textarea className={field} rows={5} value={form.steps} onChange={set("steps")} />
        </label>
        <label className={label}>
          Citations (&quot;Ch. 20: text; Ch. 35: text&quot;)
          <textarea className={field} rows={2} value={form.citations} onChange={set("citations")} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={label}>
            First chapter
            <input className={field} type="number" min="0" step="any" value={form.min_chapter} onChange={set("min_chapter")} />
          </label>
          <label className={label}>
            Update chapter (optional)
            <input className={field} type="number" min="0" step="any" value={form.update_chapter} onChange={set("update_chapter")} />
          </label>
        </div>
        <label className={label}>
          Updated Intel (optional)
          <textarea className={field} rows={2} value={form.updated_intel} onChange={set("updated_intel")} />
        </label>

        {warnings.map((warning) => (
          <p key={warning} className="rounded-md border border-accent bg-surface-2 p-2 text-sm">⚠ {warning}</p>
        ))}
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
          I checked every chapter number and there are no spoilers.
        </label>
        <div className="flex flex-wrap gap-2">
          {note.status === "draft" ? (
            <>
              <button type="button" className={primary} disabled={busy || !verified} onClick={() => save("published")}>
                Approve &amp; Publish
              </button>
              <button type="button" className={secondary} disabled={busy} onClick={() => save("draft")}>
                Save draft
              </button>
            </>
          ) : (
            <>
              <button type="button" className={primary} disabled={busy || !verified} onClick={() => save("published")}>
                Save changes
              </button>
              <button type="button" className={secondary} disabled={busy} onClick={() => save("draft")}>
                Unpublish
              </button>
            </>
          )}
          <button type="button" className={secondary} disabled={busy} onClick={remove}>
            Delete
          </button>
        </div>
        <p role="status" className="text-sm">{message}</p>
      </div>
    </details>
  );
}
