-- I file mandati in chat a un amico (garanzie, documenti, foto): archivio privato, li vedono solo le due persone della chat.
-- Percorso: <chi manda>/<chi riceve>/<nome>. Solo aggiunte: i messaggi di testo restano come sono.
insert into storage.buckets (id, name, public, file_size_limit) values ('dm-files', 'dm-files', false, 26214400) on conflict (id) do nothing;

create or replace function public._dm_path_ok(p_name text, p_write boolean) returns boolean
language plpgsql stable security invoker set search_path = '' as $$
declare a text := split_part(p_name, '/', 1); b text := split_part(p_name, '/', 2); me text := (select auth.uid())::text;
begin
  if me is null or p_name !~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[A-Za-z0-9._-]{1,120}$' then return false; end if;
  if p_write then return a = me and public.are_friends(a::uuid, b::uuid); end if;
  return me in (a, b);
exception when others then return false;
end $$;
revoke all on function public._dm_path_ok(text, boolean) from public, anon;
grant execute on function public._dm_path_ok(text, boolean) to authenticated;

drop policy if exists dm_files_read on storage.objects;
create policy dm_files_read on storage.objects for select to authenticated using (bucket_id = 'dm-files' and public._dm_path_ok(name, false));
drop policy if exists dm_files_write on storage.objects;
create policy dm_files_write on storage.objects for insert to authenticated with check (bucket_id = 'dm-files' and public._dm_path_ok(name, true));
drop policy if exists dm_files_delete on storage.objects;
create policy dm_files_delete on storage.objects for delete to authenticated using (bucket_id = 'dm-files' and split_part(name, '/', 1) = (select auth.uid())::text);

alter table public.dm_messages add column if not exists file jsonb;
alter table public.dm_messages drop constraint if exists dm_file_ok;
alter table public.dm_messages add constraint dm_file_ok check (
  file is null or (jsonb_typeof(file) = 'object' and pg_column_size(file) < 1200
    and starts_with(coalesce(file ->> 'path', ''), sender::text || '/' || recipient::text || '/')
    and char_length(coalesce(file ->> 'name', '')) between 1 and 160 and coalesce(file ->> 'kind', '') in ('file', 'image', 'video', 'audio')));
