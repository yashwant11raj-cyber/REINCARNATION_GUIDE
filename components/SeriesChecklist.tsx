"use client";

import { useShieldedData } from "@/hooks/useShieldedData";
import { toReading } from "@/lib/progress";
import { PHASES, type Checklist } from "@/lib/types";
import { useProgress } from "./ProgressProvider";
import SimulatorLink from "./SimulatorLink";

export default function SeriesChecklist({ slug }: { slug: string }) {
  const { ready, progress } = useProgress();
  const position = toReading(progress)[slug];
  const { data, failed, loading } = useShieldedData<Checklist>(
    "/api/checklist",
    ready && position ? { slug, reading: { [slug]: position } } : null,
  );

  if (!ready || !position) return null;

  return (
    <section className="mt-6 rounded-xl border border-accent bg-surface p-4">
      <h2 className="font-display text-2xl font-bold">📌 Year 1–2 Survival Checklist</h2>
      {failed && <p role="alert" className="mt-3">Could not load the checklist. Refresh to try again.</p>}
      {!failed && loading && <p className="mt-3 text-muted">Loading checklist…</p>}
      {data &&
        PHASES.map((phase) => (
          <details key={phase.key} open className="mt-4">
            <summary className="cursor-pointer font-semibold">{phase.title}</summary>
            {data[phase.key].length === 0 ? (
              <p className="mt-2 text-sm text-muted">Nothing unlocked yet.</p>
            ) : (
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {data[phase.key].map((item, index) => (
                  <li key={index}>
                    {item.text} <span className="text-xs text-muted">Ch. {item.chapter}</span>
                  </li>
                ))}
              </ul>
            )}
          </details>
        ))}
      <SimulatorLink slug={slug} />
    </section>
  );
}
