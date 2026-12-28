export const REQUEST_FORMATS = ["Manga", "Manhwa", "Web Novel", "Bug"] as const;
export const REQUEST_STATUSES = ["Planned", "In Progress", "Done"] as const;

export type SeriesRequest = {
  id: string;
  title: string;
  format: (typeof REQUEST_FORMATS)[number];
  notes: string | null;
  status: (typeof REQUEST_STATUSES)[number];
  upvotes: number;
};

/** Only real Discord invite links are shown. */
export function discordInvite(value: string | undefined) {
  return /^https:\/\/(discord\.gg|discord\.com\/invite)\/[\w-]+\/?$/.test(value ?? "") ? value : undefined;
}
