-- The AI Simulator was removed. This deletes its usage table and counter.
-- Run once, after the new code is in place. Safe to run again.
begin;
drop function if exists public.consume_ai_check();
drop table if exists public.ai_usage_logs;
commit;
