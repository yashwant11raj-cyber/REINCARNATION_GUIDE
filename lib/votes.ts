export type VoteType = "lifesaver" | "gamble";
export type NoteVotes = { lifesaver: number; gamble: number; mine?: VoteType };

/** What the counts will look like after this tap. Tapping your own vote removes it. */
export function applyVote(votes: NoteVotes, type: VoteType): NoteVotes {
  const next: NoteVotes = { ...votes, mine: votes.mine === type ? undefined : type };
  if (votes.mine) next[votes.mine] -= 1;
  if (next.mine) next[next.mine] += 1;
  return next;
}
