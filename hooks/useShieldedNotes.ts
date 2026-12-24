"use client";

import { useEffect, useState } from "react";
import type { Reading } from "@/lib/shield";
import type { Category, NotesResponse } from "@/lib/types";

type Query = { reading: Reading; slug?: string; category?: Category };
type State = { key: string; data?: NotesResponse; failed?: boolean };

export function useShieldedNotes(query: Query | null) {
  const key = query ? JSON.stringify(query) : "";
  const [state, setState] = useState<State>({ key: "" });

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: key,
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setState({ key, data: await res.json() });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ key, failed: true });
      });
    return () => controller.abort();
  }, [key]);

  // Never show results that belong to an earlier format or chapter
  const current = state.key === key ? state : null;
  return { data: current?.data, failed: current?.failed ?? false, loading: !current };
}
