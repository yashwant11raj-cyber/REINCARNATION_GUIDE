"use client";

import { useEffect, useRef } from "react";
import type { VisibleNote } from "@/lib/types";
import NoteBadges from "./NoteBadges";
import SimulatorLink from "./SimulatorLink";

type Props = {
  note: VisibleNote;
  showSeries?: boolean;
  onClose: () => void;
  children: React.ReactNode; // vote buttons
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <h3 className="font-display mb-2 text-lg font-bold">{title}</h3>
      {children}
    </section>
  );
}

// Layer 2: the full method
export default function NoteDialog({ note, showSeries, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="note-title"
      onClose={() => {
        // close() in the cleanup above also fires this; only react if still on the page
        if (ref.current && !ref.current.open) onClose();
      }}
      onClick={(event) => event.target === ref.current && ref.current.close()}
      className="m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-2xl rounded-xl border border-accent bg-surface p-0 text-text backdrop:bg-black/70"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <NoteBadges note={note} showSeries={showSeries} />
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="cursor-pointer rounded-md border border-line px-3 py-1 text-sm"
          >
            Close
          </button>
        </div>
        <h2 id="note-title" className="font-display mt-3 text-2xl font-bold break-words">
          {note.title}
        </h2>

        {note.prerequisites.length > 0 && (
          <Section title="Prerequisites and ingredients">
            <ul className="list-disc space-y-1 pl-5">
              {note.prerequisites.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </Section>
        )}
        {note.steps.length > 0 && (
          <Section title="Method">
            <ol className="list-decimal space-y-1 pl-5">
              {note.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          </Section>
        )}
        {note.intel && (
          <p className="mt-5 rounded-md border border-accent bg-surface-2 p-3">
            <strong>Updated Intel (Ch. {note.intel.chapter}): </strong>
            {note.intel.text}
          </p>
        )}
        {note.citations.length > 0 && (
          <Section title="Chapter citations">
            <ul className="space-y-1 text-sm text-muted">
              {note.citations.map((entry, index) => (
                <li key={index}>{entry}</li>
              ))}
            </ul>
          </Section>
        )}
        <div className="mt-5 border-t border-line pt-4">{children}</div>
        <SimulatorLink slug={note.series.slug} />
      </div>
    </dialog>
  );
}
