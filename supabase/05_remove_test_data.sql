-- Deletes both test series and, with them, their notes. Run before launch.
delete from public.series where slug in ('test-demon-forest', 'test-slow-alchemist');
-- The example from 07, only if it was never edited
delete from public.series where slug = 'series-title-here' and title = 'SERIES TITLE HERE';
