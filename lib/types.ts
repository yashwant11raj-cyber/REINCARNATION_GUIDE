export type Format = "Manga" | "Manhwa" | "Web Novel";
export type DangerRank = "S" | "A" | "B" | "C" | "D" | "E" | "F";

export type SeriesSummary = {
  id: string;
  title: string;
  slug: string;
  format_list: Format[];
  danger_rank: DangerRank;
  emblem_type: string;
};

export const CATEGORIES = [
  "Secret Exploits",
  "Alchemy & Cooking",
  "Magic Mechanics",
  "Economy & Survival",
  "Faction Intel",
  "Artifacts & Relics",
  "Lore Timelines",
] as const;
export type Category = (typeof CATEGORIES)[number];

// A published row from guide_notes, joined to its series
export type NoteRow = {
  id: string;
  source_format: Format;
  title: string;
  category: Category;
  risk_level: string;
  steps: string[];
  min_chapter: number;
  update_chapter: number | null;
  updated_intel: string | null;
  series: { slug: string; title: string };
};

// What the browser receives: the retcon text only once it is unlocked
export type VisibleNote = Omit<NoteRow, "update_chapter" | "updated_intel"> & {
  intel: { chapter: number; text: string } | null;
};

export type LockedSeries = { slug: string; title: string };
export type NotesResponse = { notes: VisibleNote[]; locked: LockedSeries[] };
