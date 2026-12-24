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
