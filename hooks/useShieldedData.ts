"use client";

import { useEffect, useState } from "react";

type State<T> = { key: string; data?: T; failed?: boolean };

/** POSTs the query and returns only results that match the current query. */
export function useShieldedData<T>(url: string, query: object | null) {
  const key = query ? JSON.stringify(query) : "";
  const [state, setState] = useState<State<T>>({ key: "" });

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    fetch(url, {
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
  }, [url, key]);

  // Never show results that belong to an earlier format or chapter
  const current = state.key === key ? state : null;
  return { data: current?.data, failed: current?.failed ?? false, loading: !current };
}
