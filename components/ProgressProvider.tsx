"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { parseProgress, type Progress } from "@/lib/progress";
import type { Format } from "@/lib/types";

const KEY = "isekai.progress";
const listeners = new Set<() => void>();
let memory: string | null = null; // used when the browser blocks storage

function read() {
  try {
    return localStorage.getItem(KEY) ?? memory ?? "{}";
  } catch {
    return memory ?? "{}";
  }
}

function write(progress: Progress) {
  memory = JSON.stringify(progress);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // Kept for this visit only.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // changes made in other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

type ProgressContext = {
  ready: boolean; // false until the browser's saved list has been read
  progress: Progress;
  save: (slug: string, format: Format, chapter: number) => void;
  remove: (slug: string) => void;
};

const Context = createContext<ProgressContext | null>(null);

export default function ProgressProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const progress = useMemo(() => parseProgress(raw), [raw]);

  const save = useCallback((slug: string, format: Format, chapter: number) => {
    const current = parseProgress(read());
    const chapters = { ...current[slug]?.chapters, [format]: chapter };
    write({ ...current, [slug]: { format, chapters } });
  }, []);

  const remove = useCallback((slug: string) => {
    const current = parseProgress(read());
    delete current[slug];
    write(current);
  }, []);

  const value = useMemo(
    () => ({ ready: raw !== null, progress, save, remove }),
    [raw, progress, save, remove],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useProgress() {
  const context = useContext(Context);
  if (!context) throw new Error("useProgress must be used inside ProgressProvider");
  return context;
}
