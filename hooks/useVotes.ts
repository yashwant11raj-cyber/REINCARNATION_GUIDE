"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { applyVote, type NoteVotes, type VoteType } from "@/lib/votes";
import { useUser } from "./useUser";

/** Vote totals for the notes on screen, plus this user's own votes. */
export function useVotes(noteIds: string[]) {
  const userId = useUser();
  const ids = noteIds.join(",");
  const supabase = useMemo(() => createClient(), []);
  const [votes, setVotes] = useState<Record<string, NoteVotes>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    if (!ids || userId === undefined) return;
    const list = ids.split(",");
    const [totals, own] = await Promise.all([
      supabase.rpc("get_vote_counts", { note_ids: list }),
      userId
        ? supabase.from("note_votes").select("note_id, vote_type").eq("user_id", userId).in("note_id", list)
        : Promise.resolve({ data: [], error: null }),
    ]);
    if (totals.error || own.error) return setError(true);

    const result: Record<string, NoteVotes> = {};
    for (const id of list) result[id] = { lifesaver: 0, gamble: 0 };
    for (const row of totals.data as { note_id: string; lifesaver: number; gamble: number }[]) {
      result[row.note_id] = { lifesaver: Number(row.lifesaver), gamble: Number(row.gamble) };
    }
    for (const row of own.data as { note_id: string; vote_type: VoteType }[]) {
      result[row.note_id].mine = row.vote_type;
    }
    setVotes(result);
    setError(false);
  }, [ids, userId, supabase]);

  useEffect(() => {
    // State is only set after the database replies
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  // Row Level Security in the database ensures people can only change their own vote
  async function vote(noteId: string, type: VoteType) {
    if (!userId || busy) return;
    setBusy(true);
    const mine = votes[noteId]?.mine;
    const table = supabase.from("note_votes");
    const before = votes[noteId];
    if (before) setVotes((all) => ({ ...all, [noteId]: applyVote(before, type) }));
    let result;
    if (mine === type) {
      result = await table.delete().eq("note_id", noteId).eq("user_id", userId);
    } else if (mine) {
      result = await table.update({ vote_type: type }).eq("note_id", noteId).eq("user_id", userId);
    } else {
      result = await table.insert({ note_id: noteId, vote_type: type });
      // Already voted in another tab: change that vote instead
      if (result.error?.code === "23505") {
        result = await table.update({ vote_type: type }).eq("note_id", noteId).eq("user_id", userId);
      }
    }
    if (result.error && before) setVotes((all) => ({ ...all, [noteId]: before }));
    await load();
    if (result.error) setError(true);
    setBusy(false);
  }

  return { votes, vote, busy, error, loggedIn: Boolean(userId) };
}
