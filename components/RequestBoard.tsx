"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useUser } from "@/hooks/useUser";
import { REQUEST_FORMATS, REQUEST_STATUSES, type SeriesRequest } from "@/lib/community";
import { createClient } from "@/lib/supabase/client";

const field = "w-full rounded-md border border-line bg-bg px-3 py-2 text-base text-text";

export default function RequestBoard() {
  const userId = useUser();
  const supabase = useMemo(() => createClient(), []);
  const [requests, setRequests] = useState<SeriesRequest[]>();
  const [mine, setMine] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (userId === undefined) return;
    const list = await supabase
      .from("series_requests")
      .select("id, title, format, notes, status, upvotes")
      .order("upvotes", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(100);
    if (list.error) return setError("Could not load requests.");
    setRequests(list.data as SeriesRequest[]);

    if (!userId) {
      setMine([]);
      setIsAdmin(false);
      return;
    }
    const [votes, profile] = await Promise.all([
      supabase.from("series_request_votes").select("request_id").eq("user_id", userId),
      supabase.from("profiles").select("role").eq("id", userId).maybeSingle(),
    ]);
    setMine((votes.data ?? []).map((row) => row.request_id));
    setIsAdmin(profile.data?.role === "admin"); // the database enforces this too
  }, [supabase, userId]);

  useEffect(() => {
    // State is only set after the database replies
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function run(action: PromiseLike<{ error: { code?: string; message: string } | null }>) {
    setBusy(true);
    const result = await action;
    // 23505: already upvoted in another tab, which a reload will show
    setError(
      !result.error || result.error.code === "23505"
        ? ""
        : result.error.message.includes("request_limit")
          ? "You can post 5 requests a day. Try again tomorrow."
          : "That did not save. Refresh and try again.",
    );
    await load();
    setBusy(false);
    return !result.error;
  }

  const upvote = (id: string) =>
    run(
      mine.includes(id)
        ? supabase.from("series_request_votes").delete().eq("request_id", id).eq("user_id", userId!)
        : supabase.from("series_request_votes").insert({ request_id: id }),
    );

  return (
    <>
      {userId === null && (
        <p className="mt-6">
          <Link href="/login?next=%2Fcommunity" className="font-semibold text-accent underline">Log in</Link>{" "}
          to add a request or upvote.
        </p>
      )}
      {userId && <RequestForm busy={busy} onSubmit={(values) => run(supabase.from("series_requests").insert(values))} />}

      {error && <p role="alert" className="mt-4">{error}</p>}
      {!requests && !error && <p className="mt-6 text-muted">Loading requests…</p>}
      {requests?.length === 0 && <p className="mt-6 text-muted">No requests yet. Be the first.</p>}

      <ul className="mt-6 space-y-3">
        {requests?.map((request) => (
          <li key={request.id} className="flex gap-3 rounded-lg border border-line bg-surface p-4">
            <button
              type="button"
              disabled={!userId || busy}
              aria-pressed={mine.includes(request.id)}
              aria-label={`Upvote ${request.title}`}
              onClick={() => upvote(request.id)}
              className={`h-fit min-w-14 rounded-md border px-2 py-2 text-sm enabled:cursor-pointer ${
                mine.includes(request.id) ? "border-accent bg-accent text-on-accent" : "border-line"
              }`}
            >
              ▲ {request.upvotes}
            </button>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold break-words">{request.title}</h3>
              <p className="text-xs text-muted">{request.format} · {request.status}</p>
              {request.notes && (
                <details className="mt-1 text-sm">
                  <summary className="cursor-pointer text-muted">Details</summary>
                  <p className="mt-1 break-words whitespace-pre-wrap">{request.notes}</p>
                </details>
              )}
              {isAdmin && (
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                  <select
                    aria-label={`Status of ${request.title}`}
                    value={request.status}
                    disabled={busy}
                    onChange={(event) =>
                      run(supabase.from("series_requests").update({ status: event.target.value }).eq("id", request.id))
                    }
                    className="rounded-md border border-line bg-bg px-2 py-1"
                  >
                    {REQUEST_STATUSES.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={busy}
                    className="cursor-pointer underline"
                    onClick={() =>
                      window.confirm(`Delete "${request.title}"?`) &&
                      run(supabase.from("series_requests").delete().eq("id", request.id))
                    }
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

type Values = { title: string; format: string; notes: string | null };

function RequestForm({ busy, onSubmit }: { busy: boolean; onSubmit: (values: Values) => Promise<boolean> }) {
  const [title, setTitle] = useState("");
  const [format, setFormat] = useState<string>(REQUEST_FORMATS[0]);
  const [notes, setNotes] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const saved = await onSubmit({ title: title.trim(), format, notes: notes.trim() || null });
    if (saved) {
      setTitle("");
      setNotes("");
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3 rounded-xl border border-accent bg-surface p-4">
      <h2 className="font-display text-xl font-bold">Request a series or report a bug</h2>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Title
        <input className={field} required minLength={2} maxLength={150} value={title}
          onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Type
        <select className={field} value={format} onChange={(event) => setFormat(event.target.value)}>
          {REQUEST_FORMATS.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Details (optional, public, no spoilers)
        <textarea className={field} rows={3} maxLength={1000} value={notes}
          onChange={(event) => setNotes(event.target.value)} />
      </label>
      <button type="submit" disabled={busy}
        className="cursor-pointer rounded-md bg-accent px-4 py-2 font-semibold text-on-accent disabled:opacity-60">
        Submit
      </button>
    </form>
  );
}
