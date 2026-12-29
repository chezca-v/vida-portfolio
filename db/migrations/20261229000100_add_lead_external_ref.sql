-- Lets the Cal.com webhook store each booking once, even when Cal.com retries
-- the same delivery. Existing grants and policies already cover new columns.
alter table public.leads add column external_ref text unique;
