-- Create artifacts bucket (private)
insert into storage.buckets (id, name, public)
values ('artifacts', 'artifacts', false)
on conflict (id) do nothing;

-- Users can only access files in their own folder. Storage path convention:
-- artifacts/{user_id}/{evidence_id}/{filename}
create policy "Users can upload their own artifacts"
  on storage.objects for insert
  with check (
    bucket_id = 'artifacts'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can view their own artifacts"
  on storage.objects for select
  using (
    bucket_id = 'artifacts'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete their own artifacts"
  on storage.objects for delete
  using (
    bucket_id = 'artifacts'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
