"use client";

import type { Reading } from "@/lib/shield";
import type { Category, NotesResponse } from "@/lib/types";
import { useShieldedData } from "./useShieldedData";

type Query = { reading: Reading; slug?: string; category?: Category };

export function useShieldedNotes(query: Query | null) {
  return useShieldedData<NotesResponse>("/api/notes", query);
}
