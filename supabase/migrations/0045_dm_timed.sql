-- Messaggi a tempo (1, 8, 12, 24 ore) e foto o video da vedere una volta sola. Dipende da 0044.
alter table public.dm_messages add column if not exists ttl integer;
alter table public.dm_messages add column if not exists once boolean not null default false;
alter table public.dm_messages add column if not exists expires_at timestamptz;
alter table public.dm_messages add column if not exists opened_at timestamptz;
alter table public.dm_messages drop constraint if exists dm_ttl_ok;
alter table public.dm_messages add constraint dm_ttl_ok check (ttl is null or ttl between 60 and 7776000);
alter table public.dm_messages drop constraint if exists dm_once_ok;
alter table public.dm_messages add constraint dm_once_ok check (not once or (file is not null and file ->> 'kind' in ('image', 'video')));
create index if not exists dm_messages_expires on public.dm_messages (expires_at) where expires_at is not null;
create index if not exists dm_messages_path on public.dm_messages ((file ->> 'path')) where file is not null;

-- l'ora di scadenza la decide il server, non il telefono di chi scrive
create or replace function public._dm_timed() returns trigger language plpgsql set search_path = '' as $$
begin
  new.opened_at := null; new.expires_at := case when new.ttl is null then null else now() + make_interval(secs => new.ttl) end;
  return new;
end $$;
revoke all on function public._dm_timed() from public, anon, authenticated;
drop trigger if exists dm_timed on public.dm_messages;
create trigger dm_timed before insert on public.dm_messages for each row execute function public._dm_timed();

-- un messaggio scaduto non lo legge più nessuno
drop policy if exists dm_read on public.dm_messages;
create policy dm_read on public.dm_messages for select to authenticated using (auth.uid() in (sender, recipient) and (expires_at is null or expires_at > now()));

-- «vista una volta»: vero solo la prima volta, solo per chi la riceve
create or replace function public.dm_open_once(p_id uuid) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.dm_messages set opened_at = now() where id = p_id and recipient = auth.uid() and once and opened_at is null and (expires_at is null or expires_at > now());
  return found;
end $$;
revoke all on function public.dm_open_once(uuid) from public, anon;
grant execute on function public.dm_open_once(uuid) to authenticated;

-- il file di un messaggio scaduto o già visto non si scarica più (chi l'ha mandato lo vede ancora solo per poterlo cancellare)
create or replace function public._dm_file_live(p_name text) returns boolean language sql stable security definer set search_path = '' as $$
  select split_part(p_name, '/', 1) = (select auth.uid())::text or exists (select 1 from public.dm_messages m
    where m.file ->> 'path' = p_name and m.recipient = (select auth.uid()) and m.opened_at is null and (m.expires_at is null or m.expires_at > now()));
$$;
revoke all on function public._dm_file_live(text) from public, anon;
grant execute on function public._dm_file_live(text) to authenticated;
drop policy if exists dm_files_read on storage.objects;
create policy dm_files_read on storage.objects for select to authenticated using (bucket_id = 'dm-files' and public._dm_path_ok(name, false) and public._dm_file_live(name));

-- pulizia: ogni ora i messaggi scaduti si cancellano davvero
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('dm-expired', '17 * * * *', 'delete from public.dm_messages where expires_at < now()');
  end if;
end $$;
