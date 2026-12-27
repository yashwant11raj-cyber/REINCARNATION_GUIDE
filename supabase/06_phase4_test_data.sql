-- Extra made-up data for Phase 4. Run AFTER 04_seed_test_data.sql.
-- Removed together with the test series by 05_remove_test_data.sql.
begin;

update public.series set
  official_links = '[
    {"label": "WEBTOON", "url": "https://www.webtoons.com/"},
    {"label": "Yen Press", "url": "https://yenpress.com/"}
  ]',
  year_one_two_checklist = '{
    "month_1": [
      {"text": "LIST-1 Find clean water", "source_format": "Manhwa", "min_chapter": 1},
      {"text": "LIST-15 Build a shelter off the ground", "source_format": "Manhwa", "min_chapter": 15},
      {"text": "LIST-WN2 Learn appraisal", "source_format": "Web Novel", "min_chapter": 2}
    ],
    "months_2_12": [
      {"text": "LIST-40 Befriend the herbalist", "source_format": "Manhwa", "min_chapter": 40}
    ],
    "year_2": [
      {"text": "LIST-120 Prepare for the beast tide", "source_format": "Manhwa", "min_chapter": 120}
    ]
  }'
where slug = 'test-demon-forest';

update public.guide_notes set
  prerequisites = '["One silver leaf", "A glass jar"]',
  citations = 'Ch. 20: first brewed; Ch. 35: tested on a wound; CITE-90 Ch. 90: sold to the guild'
where title = 'MH-20 Moonwater potion';

commit;
