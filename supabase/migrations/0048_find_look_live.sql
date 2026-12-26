-- 1) Ricerca anche senza nome, per aspetto e interessi: solo tra chi ha acceso «Trovami». 2) «Ci siamo incrociati» avvisa subito. 3) Dopo un incrocio, posizione in tempo reale per 15 minuti, solo tra quei due.
-- Dipende da 0046 e 0047. Solo aggiunte e funzioni riscritte: nessun dato viene cancellato.

-- ---------- 1. aspetto (scritto dalla persona stessa) e ricerca ----------
-- Etichette fisse, per esempio occhi:azzurri, capelli:biondi, segno:occhiali. Mai origine etnica, pelle, salute, religione o orientamento: non esistono come etichette.
alter table public.people_hints add column if not exists look text[] not null default '{}';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'people_hints_look_max') then alter table public.people_hints add constraint people_hints_look_max check (cardinality(look) <= 12); end if;
end $$;

create or replace function public.people_hints_me() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare h public.people_hints;
begin
  perform public._require_social(); select * into h from public.people_hints where user_id = auth.uid();
  return jsonb_build_object('enabled', coalesce(h.enabled, false), 'city', coalesce(h.city, ''), 'interests', to_jsonb(coalesce(h.interests, '{}'::text[])), 'look', to_jsonb(coalesce(h.look, '{}'::text[])), 'allow_hello', coalesce(h.allow_hello, true), 'adult', public._adult_ok(auth.uid()));
end $$;
create or replace function public.people_look_set(p_look text[]) returns void language plpgsql security definer set search_path = '' as $$
declare list text[];
begin
  perform public._require_social();
  if not public._adult_ok(auth.uid()) then raise exception 'solo_maggiorenni' using errcode = 'P0001'; end if;
  select coalesce(array_agg(x), '{}') into list from (select distinct x from unnest(coalesce(p_look, '{}')) x where x ~ '^(occhi|capelli|forma|lunghezza|altezza|segno):[a-z]{2,20}$' limit 12) q;
  insert into public.people_hints (user_id, look) values (auth.uid(), list) on conflict (user_id) do update set look = excluded.look, updated_at = now();
end $$;

-- Un indizio può avere «f» (etichetta dell'aspetto). Con almeno un indizio si cerca SOLO tra chi ha acceso «Trovami». Solo nome: vale la scelta «Fatti trovare cercando il mio nome».
-- Senza nome: almeno 2 indizi diversi, almeno 2 devono corrispondere, massimo 5 persone e 20 ricerche l'ora, senza guardare i post: così non diventa un catalogo di persone.
create or replace function public.people_find(p_name text, p_clues jsonb default '[]'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); words text[]; out jsonb; named boolean; clued integer;
begin
  perform public._require_social();
  if not public._adult_ok(uid) then raise exception 'solo_maggiorenni' using errcode = 'P0001'; end if;
  select array_agg(w) into words from regexp_split_to_table(public._norm(p_name), '[^a-z0-9]+') w where w <> '';
  if words is not null and not exists (select 1 from unnest(words) w where char_length(w) >= 2) then raise exception 'serve_il_nome' using errcode = 'P0001'; end if;
  named := words is not null;
  select count(distinct coalesce(nullif(c ->> 'f', ''), c ->> 'w')) into clued from jsonb_array_elements(case when jsonb_typeof(p_clues) = 'array' then p_clues else '[]'::jsonb end) with ordinality a(c, n)
    where n <= 8 and (coalesce(c ->> 'f', '') <> '' or char_length(regexp_replace(public._norm(c ->> 'w'), '[^a-z0-9 ]', '', 'g')) >= 3);
  if not named and clued < 2 then raise exception 'servono_due_indizi' using errcode = 'P0001'; end if;
  if (select count(*) from public.people_search_log where user_id = uid and at > now() - interval '1 minute') >= 10
    or (select count(*) from public.people_search_log where user_id = uid and at > now() - interval '1 hour') >= (case when named then 60 else 20 end) then raise exception 'troppe_ricerche' using errcode = 'P0001'; end if;
  delete from public.people_search_log where user_id = uid and at < now() - interval '1 hour';
  insert into public.people_search_log (user_id) values (uid);

  with clue as (
    select n, left(c ->> 'l', 40) as l, case when c ->> 'f' ~ '^(occhi|capelli|forma|lunghezza|altezza|segno):[a-z]{2,20}$' then c ->> 'f' end as f, regexp_replace(public._norm(left(c ->> 'w', 40)), '[^a-z0-9 ]', '', 'g') as w,
      array(select z from (select regexp_replace(public._norm(left(x, 40)), '[^a-z0-9 ]', '', 'g') as z from jsonb_array_elements_text(case when jsonb_typeof(c -> 'near') = 'array' then c -> 'near' else '[]'::jsonb end) x limit 12) q where char_length(z) >= 3) as near
    from jsonb_array_elements(case when jsonb_typeof(p_clues) = 'array' then p_clues else '[]'::jsonb end) with ordinality a(c, n) where n <= 8
  ), who as (
    select p.user_id, p.display_name, public._norm(p.bio) as bio, case when h.enabled then public._norm(array_to_string(h.interests, ' | ')) else '' end as likes, case when h.enabled then public._norm(h.city) else '' end as city, coalesce(h.allow_hello, true) as hello, case when h.enabled then h.look else '{}'::text[] end as look,
      (select public._norm(string_agg(b.body, ' ')) from (select s.body from public.social_posts s where named and s.author_id = p.user_id and s.deleted_at is null and s.audience = 'public' order by s.created_at desc limit 100) b) as posts,
      (select public._norm(string_agg(b.t, ' ')) from (select l.title || ' ' || l.body as t from public.social_listings l where named and l.author_id = p.user_id and l.deleted_at is null and l.audience = 'public' order by l.created_at desc limit 50) b) as ads
    from (select x.* from public.social_profiles x where x.discoverable and x.user_id <> uid
        and (not named or (select bool_and((' ' || regexp_replace(public._norm(x.display_name), '[^a-z0-9]+', ' ', 'g')) like '% ' || w || '%') from unnest(words) w))
        and (clued = 0 or exists (select 1 from public.people_hints e where e.user_id = x.user_id and e.enabled))
        and not public._blocked(uid, x.user_id) and public._adult_ok(x.user_id) order by x.display_name limit case when named then 200 else 5000 end) p
    left join public.people_hints h on h.user_id = p.user_id
  ), pts as (
    select w.user_id, c.n, c.l, case when c.f is not null then case when c.f = any (w.look) then 5 when c.f not like 'segno:%' and exists (select 1 from unnest(w.look) z where split_part(z, ':', 1) = split_part(c.f, ':', 1)) then -2 else 0 end else greatest(
      case when w.likes ~ ('\m' || c.w) then 5 else 0 end, case when w.city ~ ('\m' || c.w) then 4 else 0 end, case when w.bio ~ ('\m' || c.w) then 4 else 0 end,
      case when w.posts ~ ('\m' || c.w) then 3 else 0 end, case when w.ads ~ ('\m' || c.w) then 3 else 0 end,
      case when exists (select 1 from unnest(c.near) z where w.likes ~ ('\m' || z) or w.bio ~ ('\m' || z)) then 1 else 0 end) end as p
    from who w cross join clue c where c.f is not null or char_length(c.w) >= 3
  ), tot as (
    select w.user_id, w.display_name, w.hello, coalesce(sum(t.p), 0) as clue_pts,
      coalesce(jsonb_agg(t.l order by t.n) filter (where t.p >= 3), '[]'::jsonb) as matched, coalesce(jsonb_agg(t.l order by t.n) filter (where t.p between 1 and 2), '[]'::jsonb) as near,
      (select count(*) from public.social_follows a where a.follower_id = uid and a.status = 'accepted' and exists (select 1 from public.social_follows b where b.status = 'accepted' and ((b.follower_id = w.user_id and b.followed_id = a.followed_id) or (b.follower_id = a.followed_id and b.followed_id = w.user_id)))) as common
    from who w left join pts t on t.user_id = w.user_id group by w.user_id, w.display_name, w.hello
  ), best as (select * from tot where named or (clue_pts >= 8 and jsonb_array_length(matched) >= 2) order by clue_pts + least(common, 3) desc, display_name limit case when named then 20 else 5 end)
  select coalesce(jsonb_agg(public._card(b.user_id) || jsonb_build_object('matched', b.matched, 'near', b.near, 'common', b.common, 'score', b.clue_pts + least(b.common, 3),
    'can_hello', b.hello and not public.are_friends(uid, b.user_id), 'hellos', (select 1 + (g.body2 is not null)::int from public.people_hellos g where g.from_user = uid and g.to_user = b.user_id)) order by b.clue_pts + least(b.common, 3) desc, b.display_name), '[]'::jsonb) into out from best b;
  return out;
end $$;

-- ---------- 2. incroci: avviso subito ----------
create table if not exists public.people_live (
  from_user uuid not null references auth.users (id) on delete cascade,
  to_user uuid not null references auth.users (id) on delete cascade,
  lat double precision not null, lng double precision not null, acc real,
  at timestamptz not null default now(),
  until timestamptz not null,
  primary key (from_user, to_user),
  check (from_user <> to_user)
);
alter table public.people_live enable row level security;
revoke all on public.people_live from anon, authenticated;

-- «at» = ultima volta vicini. Si avvisa quando si incontrano, e di nuovo solo se per almeno 3 ore non sono stati vicini.
create or replace function public.people_cross_ping(p_lat double precision, p_lng double precision, p_acc double precision) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); c public.people_cross; o record; was timestamptz; a text; b text; lo uuid; hi uuid;
begin
  if uid is null then raise exception 'unauthorized' using errcode = 'PT401'; end if;
  if p_lat is null or p_lng is null or p_lat not between -90 and 90 or p_lng not between -180 and 180 or coalesce(p_acc, 999) > 30 then return; end if;
  select * into c from public.people_cross where user_id = uid and enabled for update;
  if not found or not public._adult_ok(uid) then return; end if;
  if c.at is not null and (c.at > now() - interval '10 seconds' or public._meters(c.lat, c.lng, p_lat, p_lng) > 70 * extract(epoch from now() - c.at)) then return; end if;
  update public.people_cross set lat = p_lat, lng = p_lng, at = now() where user_id = uid;
  for o in select x.user_id from public.people_cross x where x.enabled and x.user_id <> uid and x.at > now() - interval '2 minutes'
      and x.lat between p_lat - 0.001 and p_lat + 0.001 and public._meters(x.lat, x.lng, p_lat, p_lng) <= 20 limit 200 loop
    if public._cross_ok(uid, o.user_id) then
      lo := least(uid, o.user_id); hi := greatest(uid, o.user_id);
      perform pg_advisory_xact_lock(hashtextextended(lo::text || hi::text, 48));
      select x.at into was from public.people_crossings x where x.user_low = lo and x.user_high = hi;
      insert into public.people_crossings (user_low, user_high, notify_at, notified) values (lo, hi, now(), true)
        on conflict (user_low, user_high) do update set at = now(), notified = true, notify_at = case when was < now() - interval '3 hours' then now() else public.people_crossings.notify_at end;
      if was is null or was < now() - interval '3 hours' then
        select display_name into a from public.social_profiles where user_id = lo; select display_name into b from public.social_profiles where user_id = hi;
        perform public._push_send(lo, 'Vi siete incrociati', coalesce(b, 'Una persona che conosci') || ' è qui vicino, a circa 20 metri. Se ti va, salutala.', jsonb_build_object('kind', 'cross', 'ref', 'people'));
        perform public._push_send(hi, 'Vi siete incrociati', coalesce(a, 'Una persona che conosci') || ' è qui vicino, a circa 20 metri. Se ti va, salutala.', jsonb_build_object('kind', 'cross', 'ref', 'people'));
      end if;
    end if;
  end loop;
end $$;
-- resta solo la pulizia
create or replace function public.people_cross_tick() returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  update public.people_cross set lat = null, lng = null, at = null where at < now() - interval '10 minutes';
  delete from public.people_crossings where at < now() - interval '48 hours';
  delete from public.people_live where until <= now(); get diagnostics n = row_count;
  return n;
end $$;
create or replace function public._live_ok(a uuid, b uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select public._cross_ok(a, b) and exists (select 1 from public.people_crossings c where c.user_low = least(a, b) and c.user_high = greatest(a, b) and c.at > now() - interval '2 hours')
$$;
create or replace function public.people_cross_me() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'unauthorized' using errcode = 'PT401'; end if;
  return jsonb_build_object('enabled', coalesce((select enabled from public.people_cross where user_id = uid), false),
    'met', coalesce((select jsonb_agg(public._card(z.o) || jsonb_build_object('can_live', public._live_ok(uid, z.o)) order by z.notify_at desc) from (select case when c.user_low = uid then c.user_high else c.user_low end as o, c.notify_at, c.user_low, c.user_high from public.people_crossings c where uid in (c.user_low, c.user_high) and c.notified) z where public._cross_ok(z.user_low, z.user_high)), '[]'::jsonb),
    'muted', coalesce((select jsonb_agg(jsonb_build_object('user_id', m.other_id, 'display_name', p.display_name)) from public.people_cross_mutes m join public.social_profiles p on p.user_id = m.other_id where m.user_id = uid), '[]'::jsonb));
end $$;

-- ---------- 3. posizione in tempo reale, 15 minuti ----------
-- Ognuno decide la propria: non si può chiedere né vedere senza che l'altro prema il pulsante. Solo verso quella persona, solo dopo un incrocio delle ultime 2 ore. Si conserva un solo punto, mai il percorso.
create or replace function public.people_live_start(p_to uuid, p_lat double precision, p_lng double precision, p_acc double precision) returns timestamptz language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t timestamptz := now() + interval '15 minutes'; nm text; old timestamptz;
begin
  perform public._require_social();
  if p_lat is null or p_lng is null or p_lat not between -90 and 90 or p_lng not between -180 and 180 then raise exception 'posizione_non_valida' using errcode = 'P0001'; end if;
  if p_to is null or not public._live_ok(uid, p_to) then raise exception 'non_incrociati' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text || p_to::text, 48));
  select until into old from public.people_live where from_user = uid and to_user = p_to;
  insert into public.people_live (from_user, to_user, lat, lng, acc, until) values (uid, p_to, p_lat, p_lng, p_acc, t)
    on conflict (from_user, to_user) do update set lat = excluded.lat, lng = excluded.lng, acc = excluded.acc, at = now(), until = excluded.until;
  if old is null then
    select display_name into nm from public.social_profiles where user_id = uid;
    perform public._push_send(p_to, coalesce(nm, 'Una persona che conosci') || ' ti mostra dove si trova', 'Per 15 minuti puoi aprire la sua posizione in Maps.', jsonb_build_object('kind', 'live', 'ref', 'people'));
  end if;
  return t;
end $$;
-- aggiorna tutte le mie condivisioni attive; restituisce quante sono (0 = il telefono smette di leggere la posizione)
create or replace function public.people_live_ping(p_lat double precision, p_lng double precision, p_acc double precision) returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  if auth.uid() is null then raise exception 'unauthorized' using errcode = 'PT401'; end if;
  if p_lat is null or p_lng is null or p_lat not between -90 and 90 or p_lng not between -180 and 180 then return 0; end if;
  update public.people_live set lat = p_lat, lng = p_lng, acc = p_acc, at = now() where from_user = auth.uid() and until > now() and public._cross_ok(from_user, to_user);
  get diagnostics n = row_count; return n;
end $$;
create or replace function public.people_live_stop() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'unauthorized' using errcode = 'PT401'; end if;
  delete from public.people_live where from_user = auth.uid();
end $$;
create or replace function public.people_live_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'unauthorized' using errcode = 'PT401'; end if;
  return jsonb_build_object(
    'mine', coalesce((select jsonb_agg(jsonb_build_object('user_id', l.to_user, 'display_name', p.display_name, 'until', l.until)) from public.people_live l join public.social_profiles p on p.user_id = l.to_user where l.from_user = uid and l.until > now() and public._cross_ok(uid, l.to_user)), '[]'::jsonb),
    'to_me', coalesce((select jsonb_agg(jsonb_build_object('user_id', l.from_user, 'display_name', p.display_name, 'until', l.until, 'lat', l.lat, 'lng', l.lng, 'age', floor(extract(epoch from now() - l.at))::int)) from public.people_live l join public.social_profiles p on p.user_id = l.from_user where l.to_user = uid and l.until > now() and public._cross_ok(uid, l.from_user)), '[]'::jsonb));
end $$;
-- spegnere o escludere toglie subito anche le posizioni condivise
create or replace function public._cross_off() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'people_cross' then delete from public.people_live where new.user_id in (from_user, to_user);
  else delete from public.people_live where (from_user = new.user_id and to_user = new.other_id) or (from_user = new.other_id and to_user = new.user_id); end if;
  return null;
end $$;
create or replace trigger people_cross_off after update of enabled on public.people_cross for each row when (not new.enabled) execute function public._cross_off();
create or replace trigger people_mute_off after insert on public.people_cross_mutes for each row execute function public._cross_off();

revoke all on function public._live_ok(uuid, uuid), public._cross_off() from public, anon, authenticated;
revoke all on function public.people_look_set(text[]), public.people_live_start(uuid, double precision, double precision, double precision), public.people_live_ping(double precision, double precision, double precision), public.people_live_stop(), public.people_live_list() from public, anon;
grant execute on function public.people_look_set(text[]), public.people_live_start(uuid, double precision, double precision, double precision), public.people_live_ping(double precision, double precision, double precision), public.people_live_stop(), public.people_live_list() to authenticated;
