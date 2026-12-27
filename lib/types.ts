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
  prerequisites: string[];
  steps: string[];
  citations: string | null;
  min_chapter: number;
  update_chapter: number | null;
  updated_intel: string | null;
  series: { slug: string; title: string };
};

// What the browser receives: the retcon text only once it is unlocked
export type VisibleNote = Omit<NoteRow, "update_chapter" | "updated_intel" | "citations"> & {
  citations: string[];
  intel: { chapter: number; text: string } | null;
};

export type LockedSeries = { slug: string; title: string };
export type NotesResponse = { notes: VisibleNote[]; locked: LockedSeries[] };

export type OfficialLink = { label: string; url: string };

export const PHASES = [
  { key: "month_1", title: "Month 1: Immediate survival" },
  { key: "months_2_12", title: "Months 2–12: Foundation and power" },
  { key: "year_2", title: "Year 2: Major events and disasters" },
] as const;
export type PhaseKey = (typeof PHASES)[number]["key"];
export type Checklist = Record<PhaseKey, { text: string; chapter: number }[]>;

export const RISK_LEVELS = ["Safe", "High Mana Cost", "Fatal if Failed"] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

// Every editable column of guide_notes, as the admin sees it
export type AdminNote = {
  id: string;
  series_id: string;
  source_format: Format;
  title: string;
  category: Category;
  risk_level: RiskLevel;
  prerequisites: string[];
  steps: string[];
  citations: string | null;
  min_chapter: number;
  update_chapter: number | null;
  updated_intel: string | null;
  status: "draft" | "published";
};
export type NewNote = Omit<AdminNote, "id" | "series_id" | "source_format" | "status">;
