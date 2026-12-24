"use client";

export default function ThemeToggle() {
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
