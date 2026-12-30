"use client";

import { useLayoutEffect } from "react";

export default function ThemeToggle() {
  // Some pages (a missing series) are redrawn in the browser, which resets the theme to dark.
  useLayoutEffect(() => {
    try {
      if (localStorage.getItem("theme") === "light") document.documentElement.dataset.theme = "light";
    } catch {
      // Storage blocked: keep the default theme.
    }
  }, []);

  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage blocked: the theme still changes for this visit.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="cursor-pointer rounded-md border border-line px-3 py-2 text-sm hover:bg-surface-2"
    >
      <span className="to-light">☀ Parchment</span>
      <span className="to-dark">☾ Grimoire</span>
    </button>
  );
}
