-- Very long text, to check nothing breaks on a phone. Remove with 09.
begin;
insert into public.series (title, slug, format_list, danger_rank, emblem_type, official_links, year_one_two_checklist)
values (
  'Stress: ' || repeat('Unbreakable', 12),
  'test-stress',
  '{Manga,Manhwa,"Web Novel"}', 'B', 'crown',
  jsonb_build_array(jsonb_build_object('label', repeat('LongPublisher', 6), 'url', 'https://yenpress.com/')),
  jsonb_build_object('month_1', jsonb_build_array(
    jsonb_build_object('text', repeat('endlessword', 20), 'source_format', 'Manga', 'min_chapter', 1)))
);
insert into public.guide_notes
  (series_id, source_format, title, category, risk_level, prerequisites, steps, citations, min_chapter,
   update_chapter, updated_intel, status)
select id, 'Manga', repeat('Supercalifragilistic', 8), 'Economy & Survival', 'Fatal if Failed',
  jsonb_build_array(repeat('ingredient', 30)),
  (select jsonb_agg('Step ' || n || ' ' || repeat('again ', 30)) from generate_series(1, 15) n),
  'Ch. 1: ' || repeat('proof', 40), 1, 2, repeat('intel', 60), 'published'
from public.series where slug = 'test-stress';
commit;
