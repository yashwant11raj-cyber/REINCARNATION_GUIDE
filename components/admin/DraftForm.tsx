"use client";

import { useState } from "react";
import { MAX_RAW_NOTES } from "@/lib/draft";
import type { Format } from "@/lib/types";
import type { AdminSeries } from "./AdminDashboard";
import { field, label, primary } from "./fields";

export default function DraftForm({ series, onSaved }: { series: AdminSeries[]; onSaved: () => void }) {
  const [seriesId, setSeriesId] = useState(series[0].id);
  const formats = series.find((item) => item.id === seriesId)!.format_list;
  const [chosen, setChosen] = useState<Format>(formats[0]);
  const format = formats.includes(chosen) ? chosen : formats[0];
  const [maxChapter, setMaxChapter] = useState("");
  const [rawNotes, setRawNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [rejected, setRejected] = useState<string[]>([]);
  const [notices, setNotices] = useState<string[]>([]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setRejected([]);
    setNotices([]);
    setMessage("Asking Gemini… this can take a minute.");
    try {
      const response = await fetch("/api/admin/generate-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seriesId, format, maxChapter: Number(maxChapter), rawNotes }),
      });
      const data = await response.json();
      if (!response.ok) setMessage(data.error);
      else {
        setMessage(`Saved ${data.saved} draft(s).`);
        setRejected(data.rejected);
        setNotices(data.notices);
        onSaved();
      }
    } catch {
      setMessage("Could not reach the server.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3 rounded-xl border border-accent bg-surface p-4">
      <h2 className="font-display text-2xl font-bold">AI Guide Generator</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className={label}>
          Series
          <select className={field} value={seriesId} onChange={(e) => setSeriesId(e.target.value)}>
            {series.map((item) => (
              <option key={item.id} value={item.id}>{item.title}</option>
            ))}
          </select>
        </label>
        <label className={label}>
          Format
          <select className={field} value={format} onChange={(e) => setChosen(e.target.value as Format)}>
            {formats.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className={label}>
          Max chapter
          <input className={field} type="number" min="0" step="any" required value={maxChapter}
            onChange={(e) => setMaxChapter(e.target.value)} />
        </label>
      </div>
      <label className={label}>
        Raw notes, with chapter numbers ({rawNotes.length}/{MAX_RAW_NOTES})
        <textarea className={field} rows={8} required minLength={30} maxLength={MAX_RAW_NOTES}
          value={rawNotes} onChange={(e) => setRawNotes(e.target.value)} />
      </label>
      <p className="text-xs text-muted">
        On Gemini&apos;s free tier Google may use what you send. Do not paste anything private.
      </p>
      <button type="submit" disabled={busy} className={primary}>
        {busy ? "Generating…" : "Generate drafts"}
      </button>
      <p role="status" className="text-sm">{message}</p>
      {notices.map((notice, index) => (
        <p key={index} className="text-sm">⚠ {notice}</p>
      ))}
      {rejected.length > 0 && (
        <div className="text-sm">
          <p className="font-semibold">Thrown away by the spoiler check:</p>
          <ul className="list-disc pl-5">
            {rejected.map((reason, index) => (
              <li key={index}>{reason}</li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
