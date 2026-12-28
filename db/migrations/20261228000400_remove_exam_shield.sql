-- The exam shield was dropped from the product. Availability is now only the
-- label and booking link on site_config. Dropping the columns also removes
-- their column-level read grants.
alter table public.site_config
  drop column exam_shield_enabled,
  drop column exam_shield_until;
