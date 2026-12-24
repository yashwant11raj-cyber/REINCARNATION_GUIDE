-- Deletes both test series and, with them, their notes. Run before launch.
delete from public.series where slug in ('test-demon-forest', 'test-slow-alchemist');
