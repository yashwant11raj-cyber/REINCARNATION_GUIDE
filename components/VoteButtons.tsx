"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NoteVotes, VoteType } from "@/lib/votes";

const choices: { type: VoteType; label: string }[] = [
  { type: "lifesaver", label: "Life-Saver" },
  { type: "gamble", label: "Risky Gamble" },
];

type Props = {
  votes?: NoteVotes;
  loggedIn: boolean;
  busy: boolean;
  onVote: (type: VoteType) => void;
};

export default function VoteButtons({ votes, loggedIn, busy, onVote }: Props) {
  const pathname = usePathname();
  const style = "rounded-full border px-3 py-1.5 text-sm";

  return (
    <div role="group" aria-label="Was this useful?" className="flex flex-wrap gap-2">
      {choices.map(({ type, label }) => {
        const text = `${label} ${votes?.[type] ?? "–"}`;
        return loggedIn ? (
          <button
            key={type}
            type="button"
            disabled={!votes}
            aria-busy={busy}
            aria-pressed={votes?.mine === type}
            onClick={() => onVote(type)}
            className={`${style} cursor-pointer disabled:cursor-wait aria-busy:cursor-progress ${
              votes?.mine === type ? "border-accent bg-accent text-on-accent" : "border-line"
            }`}
          >
            {text}
          </button>
        ) : (
          <Link
            key={type}
            href={`/login?next=${encodeURIComponent(pathname)}`}
            title="Log in to vote"
            className={`${style} border-line`}
          >
            {text}
          </Link>
        );
      })}
    </div>
  );
}
