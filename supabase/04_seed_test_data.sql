-- Made-up data for testing the Spoiler Shield. Remove with 05 before launch.
-- The code at the start of each title (MH-20 = Manhwa, chapter 20) makes leaks obvious.
begin;

insert into public.series (title, slug, format_list, danger_rank, emblem_type) values
  ('Test: Demon Forest Villager', 'test-demon-forest', '{Manhwa,"Web Novel"}', 'S', 'sword'),
  ('Test: Slow Life Alchemist', 'test-slow-alchemist', '{Manga}', 'C', 'cauldron');

insert into public.guide_notes
  (series_id, source_format, title, category, risk_level, steps, min_chapter,
   update_chapter, updated_intel, status)
select s.id, n.format, n.title, n.category, n.risk, n.steps::jsonb, n.min_ch,
       n.upd_ch::numeric, n.intel, n.status
from (values
  ('test-demon-forest', 'Manhwa', 'MH-1 Edible moss', 'Economy & Survival', 'Safe',
   '["Scrape moss from the north side of trees","Boil it twice"]', 1, null, null, 'published'),
  ('test-demon-forest', 'Manhwa', 'MH-20 Moonwater potion', 'Alchemy & Cooking', 'High Mana Cost',
   '["Collect water at midnight","Add one silver leaf"]', 20, 50,
   'INTEL-50: the silver leaf is not needed.', 'published'),
  ('test-demon-forest', 'Manhwa', 'MH-100 Forest king weakness', 'Secret Exploits', 'Fatal if Failed',
   '["Strike the left horn"]', 100, null, null, 'published'),
  ('test-demon-forest', 'Web Novel', 'WN-5 Appraisal loophole', 'Magic Mechanics', 'Safe',
   '["Appraise your own reflection"]', 5, null, null, 'published'),
  ('test-demon-forest', 'Web Novel', 'WN-200 Dungeon break date', 'Lore Timelines', 'Safe',
   '["Leave the village before winter"]', 200, null, null, 'published'),
  ('test-demon-forest', 'Manhwa', 'DRAFT must never appear', 'Faction Intel', 'Safe',
   '[]', 1, null, null, 'draft'),
  ('test-slow-alchemist', 'Manga', 'MG-3 Salt distilling', 'Alchemy & Cooking', 'Safe',
   '["Filter sea water through charcoal"]', 3, null, null, 'published'),
  ('test-slow-alchemist', 'Manga', 'MG-30 Philosopher yeast', 'Alchemy & Cooking', 'High Mana Cost',
   '["Feed the starter with mana daily"]', 30, null, null, 'published')
) as n(slug, format, title, category, risk, steps, min_ch, upd_ch, intel, status)
join public.series s on s.slug = n.slug;

commit;
