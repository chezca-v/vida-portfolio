-- Public buckets serve files by URL. proposal-assets needs a signed URL.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('project-media', 'project-media', true, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'video/mp4']),
  ('schematics', 'schematics', true, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'application/pdf']),
  ('certificates', 'certificates', true, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'application/pdf']),
  ('logos', 'logos', true, 2097152, array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']),
  ('avatars', 'avatars', true, 2097152, array['image/png', 'image/jpeg', 'image/webp']),
  ('proposal-assets', 'proposal-assets', false, 20971520, array['image/png', 'image/jpeg', 'image/webp', 'application/pdf']);

create policy owner_manages_portfolio_files on storage.objects
  for all to authenticated
  using (
    bucket_id in ('project-media', 'schematics', 'certificates', 'logos', 'avatars', 'proposal-assets')
    and (select private.is_owner())
  )
  with check (
    bucket_id in ('project-media', 'schematics', 'certificates', 'logos', 'avatars', 'proposal-assets')
    and (select private.is_owner())
  );
