"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useUser } from "@/hooks/useUser";
import { toReading } from "@/lib/progress";
import { DAILY_LIMIT, MAX_SCENARIO, MIN_SCENARIO, type Plan } from "@/lib/simulate";
import { createClient } from "@/lib/supabase/client";
import { useProgress } from "./ProgressProvider";

export default function Simulator({ slug }: { slug: string }) {
  const userId = useUser();
  const { ready, progress } = useProgress();
  const position = toReading(progress)[slug];
  const [scenario, setScenario] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [used, setUsed] = useState<number>();
  // A plan is only shown for the format and chapter it was made for
  const [result, setResult] = useState<{ key: string; plan: Plan }>();
  const key = JSON.stringify(position);

  const [attempts, setAttempts] = useState(0); // bump to re-read today's count

  useEffect(() => {
    if (!userId) return;
    const today = new Date().toISOString().slice(0, 10); // the limit resets at midnight UTC
    createClient()
      .from("ai_usage_logs")
      .select("count")
      .eq("user_id", userId)
      .eq("used_date", today)
      .maybeSingle()
      .then(({ data, error }) => setUsed(error ? undefined : (data?.count ?? 0)));
  }, [userId, attempts]);

  if (!ready || userId === undefined) return <p className="mt-6 text-muted">Loading…</p>;

  const link = "font-semibold text-accent underline";
  if (!userId) {
    return (
      <p className="mt-6">
        <Link href={`/login?next=${encodeURIComponent(`/series/${slug}/simulator`)}`} className={link}>
          Log in
        </Link>{" "}
        to use the simulator.
      </p>
    );
  }
  if (!position) {
    return (
      <p className="mt-6">
        <Link href={`/series/${slug}`} className={link}>Set your format and chapter</Link> first.
      </p>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setResult(undefined);
    setMessage("Consulting the grimoire…");
    try {
      const response = await fetch("/api/simulator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, reading: { [slug]: position }, scenario }),
      });
      const data = await response.json();
      if (response.ok) {
        setResult({ key, plan: data });
        setMessage("");
      } else setMessage(data.error);
    } catch {
      setMessage("Could not reach the server.");
    }
    setAttempts((value) => value + 1);
    setBusy(false);
  }

  const plan = result?.key === key ? result.plan : undefined;

  return (
    <>
      <p className="mt-4 text-sm text-muted">
        Using notes up to {position.format} chapter {position.chapter}.
      </p>
      <form onSubmit={submit} className="mt-3 space-y-3">
        <label className="flex flex-col gap-1 text-sm text-muted">
          Your situation ({scenario.length}/{MAX_SCENARIO})
          <textarea
            required
            minLength={MIN_SCENARIO}
            maxLength={MAX_SCENARIO}
            rows={4}
            value={scenario}
            onChange={(event) => setScenario(event.target.value)}
            placeholder="I woke up as a level 1 villager in the forest with no magic."
            className="rounded-md border border-line bg-bg px-3 py-2 text-base text-text"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="cursor-pointer rounded-md bg-accent px-4 py-2 font-semibold text-on-accent disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? "Thinking…" : "Get my survival plan"}
        </button>
        <p className="text-xs text-muted">
          Checks used today: {used ?? "–"}/{DAILY_LIMIT}. Your text is sent to Google Gemini, so leave out
          anything personal.
        </p>
      </form>
      <p role="status" className="mt-3">{message}</p>

      {plan && (
        <section className="mt-4 rounded-xl border border-accent bg-surface p-4">
          <h2 className="font-display text-2xl font-bold">Survival odds: {plan.odds}</h2>
          {plan.steps.length === 0 ? (
            <p className="mt-3">Your unlocked notes do not cover this situation.</p>
          ) : (
            <ol className="mt-3 list-decimal space-y-3 pl-5">
              {plan.steps.map((step, index) => (
                <li key={index}>
                  {step.advice}
                  <span className="block text-xs text-muted">From: {step.sources.join("; ")}</span>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-4 text-xs text-muted">AI-generated from the guide notes. It can be wrong.</p>
        </section>
      )}
    </>
  );
}
