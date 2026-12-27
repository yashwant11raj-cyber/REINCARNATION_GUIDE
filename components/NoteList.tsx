"use client";

import { useState } from "react";
import { useVotes } from "@/hooks/useVotes";
import type { VisibleNote } from "@/lib/types";
import NoteBadges from "./NoteBadges";
import NoteDialog from "./NoteDialog";
import VoteButtons from "./VoteButtons";

// Layer 1: the quick reference cards
export default function NoteList({ notes, showSeries }: { notes: VisibleNote[]; showSeries?: boolean }) {
  const [openId, setOpenId] = useState<string>();
  const { votes, vote, busy, error, loggedIn } = useVotes(notes.map((note) => note.id));
  const open = notes.find((note) => note.id === openId);

  const buttons = (note: VisibleNote) => (
    <VoteButtons
      votes={votes[note.id]}
      loggedIn={loggedIn}
      busy={busy}
      onVote={(type) => vote(note.id, type)}
    />
  );
  const problem = error && (
    <p role="alert" className="text-sm">
      Could not load or save votes. Refresh and try again.
    </p>
  );

  return (
    <>
      {!open && problem}
      {notes.map((note) => (
        <article key={note.id} className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4">
          <NoteBadges note={note} showSeries={showSeries} />
          <h3 className="font-display text-lg font-bold break-words">{note.title}</h3>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
            {buttons(note)}
            <button
              type="button"
              onClick={() => setOpenId(note.id)}
              aria-label={`View method: ${note.title}`}
              className="cursor-pointer text-sm font-semibold text-accent underline"
            >
              View method
            </button>
          </div>
        </article>
      ))}
      {open && (
        <NoteDialog note={open} showSeries={showSeries} onClose={() => setOpenId(undefined)}>
          {buttons(open)}
          {problem}
        </NoteDialog>
      )}
    </>
  );
}
