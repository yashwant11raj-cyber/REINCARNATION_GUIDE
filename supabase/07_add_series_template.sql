-- Add a real series. Edit the values, then run in the SQL Editor.
-- slug: lowercase words joined by "-"; it becomes /series/<slug>
-- formats: any of Manga, Manhwa, Web Novel.  rank: S A B C D E F
-- emblem: compass, sword, cauldron, book or crown
-- official_links: official publishers only, never scanlation sites
insert into public.series (title, slug, format_list, danger_rank, emblem_type, official_links)
values (
  'SERIES TITLE HERE',
  'series-title-here',
  '{Manhwa,"Web Novel"}',
  'A',
  'sword',
  '[{"label": "WEBTOON", "url": "https://www.webtoons.com/"}]'
);
