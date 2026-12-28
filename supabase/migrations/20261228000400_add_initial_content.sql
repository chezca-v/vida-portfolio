-- Starting rows to edit. Unconfirmed figures stay empty and unpublished.
insert into public.profile (full_name, affiliation, program, github_url)
values (
  'Franchezca Natividad Z. Banayad',
  'Pamantasan ng Lungsod ng Maynila (PLM)',
  'BS Computer Engineering',
  'https://github.com/chezca-v'
);

insert into public.site_config default values;

insert into public.portfolio_facts (key, label) values ('gwa', 'GWA');

with organization as (
  insert into public.experiences (track, organization)
  values ('leadership_orgs', 'MSC Intramuros')
  returning id
)
insert into public.portfolio_facts (key, label, experience_id)
select 'msc_intramuros_members', 'Members', id from organization;
