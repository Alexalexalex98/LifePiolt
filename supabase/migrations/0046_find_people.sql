-- 1) Foto e video da vedere 1, 2 o 3 volte. 2) Chi ho bloccato non mi vede più da nessuna parte. 3) Ricerca per nome e indizi (interessi, città, contenuti pubblici).
-- 4) Saluto a chi non si conosce: al massimo 2 messaggi, poi decide l'altra persona. Dipende da 0035-0045. Solo aggiunte: nessun dato viene cancellato.

-- ---------- 1. quante volte si apre ----------
alter table public.dm_messages add column if not exists max_views smallint not null default 1;
alter table public.dm_messages add column if not exists views smallint not null default 0;
alter table public.dm_messages drop constraint if exists dm_views_ok;
alter table public.dm_messages add constraint dm_views_ok check (max_views between 1 and 3 and views between 0 and max_views);
create or replace function public._dm_timed() returns trigger language plpgsql set search_path = '' as $$
begin
  new.opened_at := null; new.views := 0; new.expires_at := case when new.ttl is null then null else now() + make_interval(secs => new.ttl) end;
  return new;
end $$;
-- Conta un'apertura e dice quante ne restano; -1 = non si può più aprire. All'ultima il file non si scarica più.
create or replace function public.dm_open_left(p_id uuid) returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  update public.dm_messages set views = views + 1, opened_at = case when views + 1 >= max_views then now() end
    where id = p_id and recipient = auth.uid() and once and opened_at is null and (expires_at is null or expires_at > now()) returning max_views - views into n;
  return coalesce(n, -1);
end $$;
create or replace function public.dm_open_once(p_id uuid) returns boolean language sql security definer set search_path = '' as $$ select public.dm_open_left(p_id) >= 0 $$;
revoke all on function public.dm_open_left(uuid) from public, anon;
grant execute on function public.dm_open_left(uuid) to authenticated;

-- ---------- 2. il blocco vale ovunque ----------
create or replace function public._blocked(a uuid, b uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships where user_low = least(a, b) and user_high = greatest(a, b) and status = 'blocked')
$$;
revoke all on function public._blocked(uuid, uuid) from public, anon, authenticated;
create or replace function public._hidden_from_me(p_user uuid) returns boolean language sql stable security definer set search_path = '' as $$ select public._blocked(auth.uid(), p_user) $$;
revoke all on function public._hidden_from_me(uuid) from public, anon;
grant execute on function public._hidden_from_me(uuid) to authenticated;

create or replace function public._aud_ok(p_author uuid, p_audience text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select case
    when auth.uid() is null then false
    when p_author = auth.uid() then true
    when public._blocked(auth.uid(), p_author) then false
    when p_audience = 'public' then true
    when p_audience = 'followers' then exists (select 1 from public.social_follows f where f.follower_id = auth.uid() and f.followed_id = p_author and f.status = 'accepted')
    when p_audience = 'not_followers' then not exists (select 1 from public.social_follows f where f.follower_id = auth.uid() and f.followed_id = p_author and f.status = 'accepted')
    else false end
$$;
alter policy sp_read on public.social_profiles using (public._social_ok(auth.uid()) and (user_id = auth.uid() or (not public._hidden_from_me(user_id) and (discoverable
  or exists (select 1 from public.social_follows f where (f.follower_id = auth.uid() and f.followed_id = user_id) or (f.followed_id = auth.uid() and f.follower_id = user_id))))));

create or replace function public.people_search(p_q text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public._require_social();
  return coalesce((select jsonb_agg(x) from jsonb_array_elements(public._people_search(p_q)) x where not public._blocked(auth.uid(), (x ->> 'user_id')::uuid)), '[]'::jsonb);
end $$;
create or replace function public.people_preview(p_user uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public._require_social();
  if public._blocked(auth.uid(), p_user) then raise exception 'non_visibile' using errcode = 'P0001'; end if;
  return public._people_preview(p_user);
end $$;
create or replace function public.people_by_code(p_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c jsonb;
begin
  perform public._require_social(); c := public._people_by_code(p_code);
  if public._blocked(auth.uid(), (c ->> 'user_id')::uuid) then raise exception 'codice_non_valido' using errcode = 'P0001'; end if;
  return c;
end $$;
create or replace function public.people_follow(p_user uuid) returns text language plpgsql security definer set search_path = '' as $$
begin
  perform public._require_social();
  if public._blocked(auth.uid(), p_user) then raise exception 'non_visibile' using errcode = 'P0001'; end if;
  return public._people_follow(p_user);
end $$;

-- ---------- 3. farsi trovare ----------
create table if not exists public.people_hints (
  user_id uuid primary key references auth.users (id) on delete cascade,
  enabled boolean not null default false,
  city text not null default '' check (char_length(city) <= 60),
  interests text[] not null default '{}' check (cardinality(interests) <= 15),
  allow_hello boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.people_hints enable row level security;
revoke all on public.people_hints from anon, authenticated;

create table if not exists public.people_hellos (
  from_user uuid not null references auth.users (id) on delete cascade,
  to_user uuid not null references auth.users (id) on delete cascade,
  body1 text not null check (char_length(body1) between 1 and 300),
  body2 text check (char_length(body2) between 1 and 300),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  primary key (from_user, to_user),
  check (from_user <> to_user)
);
create index if not exists people_hellos_to on public.people_hellos (to_user, created_at desc);
alter table public.people_hellos enable row level security;
revoke all on public.people_hellos from anon, authenticated;

create or replace function public._norm(t text) returns text language sql immutable set search_path = '' as $$
  select translate(lower(coalesce(t, '')), 'àáâäãåèéêëìíîïòóôöõøùúûüçñšžćčß', 'aaaaaaeeeeiiiioooooouuuucnszccs')
$$;
create or replace function public._adult_ok(p_user uuid) returns boolean language sql stable security definer set search_path = '' as $$ select public._social_ok(p_user) and public._age_at_least(p_user, 18) $$;
revoke all on function public._adult_ok(uuid) from public, anon, authenticated;

create or replace function public.people_hints_me() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare h public.people_hints;
begin
  perform public._require_social(); select * into h from public.people_hints where user_id = auth.uid();
  return jsonb_build_object('enabled', coalesce(h.enabled, false), 'city', coalesce(h.city, ''), 'interests', to_jsonb(coalesce(h.interests, '{}'::text[])), 'allow_hello', coalesce(h.allow_hello, true), 'adult', public._adult_ok(auth.uid()));
end $$;
create or replace function public.people_hints_set(p_enabled boolean, p_city text, p_interests text[], p_allow_hello boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare list text[];
begin
  perform public._require_social();
  if p_enabled and not public._adult_ok(auth.uid()) then raise exception 'solo_maggiorenni' using errcode = 'P0001'; end if;
  select coalesce(array_agg(w), '{}') into list from (select left(btrim(x), 40) as w from unnest(coalesce(p_interests, '{}')) with ordinality u(x, n) where btrim(x) <> '' order by n limit 15) q;
  insert into public.people_hints (user_id, enabled, city, interests, allow_hello) values (auth.uid(), coalesce(p_enabled, false), left(btrim(coalesce(p_city, '')), 60), list, coalesce(p_allow_hello, true))
    on conflict (user_id) do update set enabled = excluded.enabled, city = excluded.city, interests = excluded.interests, allow_hello = excluded.allow_hello, updated_at = now();
  return public.people_hints_me();
end $$;

-- Nome (obbligatorio, basta quello di battesimo) + indizi. Un indizio è {"l": "canguri", "w": "cangur", "near": ["animal"]}: «w» è la radice cercata, «near» gli argomenti vicini.
-- Si guarda SOLO ciò che la persona ha scelto di mostrare: interessi e città di «Fatti trovare», bio, post e annunci pubblici. Mai la posizione, i luoghi che frequenta, i messaggi o i dati del profilo privato.
-- Senza nome non si cerca: così nessuno può farsi dare l'elenco delle persone di una città. I minorenni e chi ha bloccato (o è bloccato) non compaiono.
create or replace function public.people_find(p_name text, p_clues jsonb default '[]'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); words text[]; out jsonb;
begin
  perform public._require_social();
  if not public._adult_ok(uid) then raise exception 'solo_maggiorenni' using errcode = 'P0001'; end if;
  select array_agg(w) into words from regexp_split_to_table(public._norm(p_name), '[^a-z0-9]+') w where w <> '';
  if words is null or not exists (select 1 from unnest(words) w where char_length(w) >= 2) then raise exception 'serve_il_nome' using errcode = 'P0001'; end if;
  if (select count(*) from public.people_search_log where user_id = uid and at > now() - interval '1 minute') >= 10
    or (select count(*) from public.people_search_log where user_id = uid and at > now() - interval '1 hour') >= 60 then raise exception 'troppe_ricerche' using errcode = 'P0001'; end if;
  delete from public.people_search_log where user_id = uid and at < now() - interval '1 hour';
  insert into public.people_search_log (user_id) values (uid);

  with clue as (
    select n, left(c ->> 'l', 40) as l, regexp_replace(public._norm(left(c ->> 'w', 40)), '[^a-z0-9 ]', '', 'g') as w,
      array(select z from (select regexp_replace(public._norm(left(x, 40)), '[^a-z0-9 ]', '', 'g') as z from jsonb_array_elements_text(case when jsonb_typeof(c -> 'near') = 'array' then c -> 'near' else '[]'::jsonb end) x limit 12) q where char_length(z) >= 3) as near
    from jsonb_array_elements(case when jsonb_typeof(p_clues) = 'array' then p_clues else '[]'::jsonb end) with ordinality a(c, n) where n <= 6
  ), who as (
    select p.user_id, p.display_name, public._norm(p.bio) as bio, case when h.enabled then public._norm(array_to_string(h.interests, ' | ')) else '' end as likes, case when h.enabled then public._norm(h.city) else '' end as city, coalesce(h.allow_hello, true) as hello,
      (select public._norm(string_agg(b.body, ' ')) from (select s.body from public.social_posts s where s.author_id = p.user_id and s.deleted_at is null and s.audience = 'public' order by s.created_at desc limit 100) b) as posts,
      (select public._norm(string_agg(b.t, ' ')) from (select l.title || ' ' || l.body as t from public.social_listings l where l.author_id = p.user_id and l.deleted_at is null and l.audience = 'public' order by l.created_at desc limit 50) b) as ads
    from (select x.* from public.social_profiles x where x.discoverable and x.user_id <> uid
        and (select bool_and((' ' || regexp_replace(public._norm(x.display_name), '[^a-z0-9]+', ' ', 'g')) like '% ' || w || '%') from unnest(words) w)
        and not public._blocked(uid, x.user_id) and public._adult_ok(x.user_id) order by x.display_name limit 200) p
    left join public.people_hints h on h.user_id = p.user_id
  ), pts as (
    select w.user_id, c.n, c.l, greatest(
      case when w.likes ~ ('\m' || c.w) then 5 else 0 end, case when w.city ~ ('\m' || c.w) then 4 else 0 end, case when w.bio ~ ('\m' || c.w) then 4 else 0 end,
      case when w.posts ~ ('\m' || c.w) then 3 else 0 end, case when w.ads ~ ('\m' || c.w) then 3 else 0 end,
      case when exists (select 1 from unnest(c.near) z where w.likes ~ ('\m' || z) or w.bio ~ ('\m' || z)) then 1 else 0 end) as p
    from who w cross join clue c where char_length(c.w) >= 3
  ), tot as (
    select w.user_id, w.display_name, w.hello, coalesce(sum(t.p), 0) as clue_pts,
      coalesce(jsonb_agg(t.l order by t.n) filter (where t.p >= 3), '[]'::jsonb) as matched, coalesce(jsonb_agg(t.l order by t.n) filter (where t.p between 1 and 2), '[]'::jsonb) as near,
      (select count(*) from public.social_follows a where a.follower_id = uid and a.status = 'accepted' and exists (select 1 from public.social_follows b where b.status = 'accepted' and ((b.follower_id = w.user_id and b.followed_id = a.followed_id) or (b.follower_id = a.followed_id and b.followed_id = w.user_id)))) as common
    from who w left join pts t on t.user_id = w.user_id group by w.user_id, w.display_name, w.hello
  ), best as (select * from tot order by clue_pts + least(common, 3) desc, display_name limit 20)
  select coalesce(jsonb_agg(public._card(b.user_id) || jsonb_build_object('matched', b.matched, 'near', b.near, 'common', b.common, 'score', b.clue_pts + least(b.common, 3),
    'can_hello', b.hello and not public.are_friends(uid, b.user_id), 'hellos', (select 1 + (g.body2 is not null)::int from public.people_hellos g where g.from_user = uid and g.to_user = b.user_id)) order by b.clue_pts + least(b.common, 3) desc, b.display_name), '[]'::jsonb) into out from best b;
  return out;
end $$;

-- ---------- 4. il saluto ----------
-- Massimo 2 messaggi a persona, per sempre, finché non accetta. Massimo 5 persone nuove al giorno. Niente link. Chi rifiuta non lo fa sapere: chi ha scritto vede sempre e solo «mandato».
create or replace function public.people_hello(p_to uuid, p_body text) returns integer language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t text := btrim(coalesce(p_body, '')); g public.people_hellos; nm text;
begin
  perform public._require_social();
  if not public._adult_ok(uid) then raise exception 'solo_maggiorenni' using errcode = 'P0001'; end if;
  if char_length(t) < 1 or char_length(t) > 300 then raise exception 'saluto_non_valido' using errcode = 'P0001'; end if;
  if t ~* '(https?:|www\.|[a-z0-9-]+\.(com|net|org|io|it|ch|me|app|ru|xyz|info|link)\M)' then raise exception 'niente_link' using errcode = 'P0001'; end if;
  if public.are_friends(uid, p_to) then raise exception 'gia_amici' using errcode = 'P0001'; end if;
  if p_to = uid or public._blocked(uid, p_to) or not public._adult_ok(p_to) or not exists (select 1 from public.social_profiles where user_id = p_to and discoverable)
    or exists (select 1 from public.people_hints where user_id = p_to and not allow_hello) then raise exception 'saluti_chiusi' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 46));
  if exists (select 1 from public.people_hellos where from_user = p_to and to_user = uid and status = 'pending') then raise exception 'ti_ha_gia_scritto' using errcode = 'P0001'; end if;
  select * into g from public.people_hellos where from_user = uid and to_user = p_to for update;
  if found then
    if g.body2 is not null or g.status = 'accepted' then raise exception 'saluti_finiti' using errcode = 'P0001'; end if;
    update public.people_hellos set body2 = t where from_user = uid and to_user = p_to;
  else
    if (select count(*) from public.people_hellos where from_user = uid and created_at > now() - interval '1 day') >= 5 then raise exception 'troppi_saluti' using errcode = 'P0001'; end if;
    insert into public.people_hellos (from_user, to_user, body1) values (uid, p_to, t);
    select display_name into nm from public.social_profiles where user_id = uid;
    perform public._push_send(p_to, 'Un saluto da ' || coalesce(nm, 'una persona'), 'Leggilo e decidi tu se rispondere.', jsonb_build_object('kind', 'hello', 'ref', 'people'));
  end if;
  return case when g.from_user is null then 1 else 2 end;
end $$;

create or replace function public.people_hello_list() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public._card(g.from_user) || jsonb_build_object('hello', jsonb_build_array(g.body1) || case when g.body2 is null then '[]'::jsonb else jsonb_build_array(g.body2) end, 'hello_at', g.created_at) order by g.created_at desc), '[]'::jsonb)
  from public.people_hellos g where g.to_user = auth.uid() and g.status = 'pending' and not public._blocked(g.from_user, g.to_user) and public._social_ok(g.from_user)
$$;

-- accetta: si diventa amici e i saluti diventano i primi messaggi della chat; rifiuta: sparisce e non può più scrivere; blocca: non mi trova più.
create or replace function public.people_hello_answer(p_from uuid, p_action text) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); g public.people_hellos; b text;
begin
  perform public._require_social();
  if p_action not in ('accept', 'decline', 'block') then raise exception 'azione_non_valida' using errcode = 'P0001'; end if;
  select * into g from public.people_hellos where from_user = p_from and to_user = uid and status = 'pending' for update;
  if not found then raise exception 'saluto_non_trovato' using errcode = 'P0001'; end if;
  if p_action = 'block' then perform public.friend_block(p_from); return; end if;
  if p_action = 'accept' and public._blocked(uid, p_from) then raise exception 'saluto_non_trovato' using errcode = 'P0001'; end if;
  update public.people_hellos set status = case p_action when 'accept' then 'accepted' else 'declined' end where from_user = p_from and to_user = uid;
  if p_action = 'accept' then
    insert into public.friendships (user_low, user_high, requested_by, status) values (least(uid, p_from), greatest(uid, p_from), p_from, 'accepted')
      on conflict (user_low, user_high) do update set status = 'accepted', updated_at = now();
    foreach b in array array_remove(array[g.body1, g.body2], null) loop
      insert into public.dm_messages (sender, recipient, body, created_at) values (p_from, uid, b, clock_timestamp());
    end loop;
    select display_name into b from public.social_profiles where user_id = uid;
    perform public._push_send(p_from, coalesce(b, 'La persona') || ' ha accettato il tuo saluto', 'Ora potete scrivervi in chat.', jsonb_build_object('kind', 'hello_ok', 'ref', 'chats'));
  end if;
end $$;

create or replace function public.friend_block(p_other uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'unauthorized' using errcode = 'PT401'; end if;
  if p_other = me then return jsonb_build_object('ok', false); end if;
  -- se l'altra persona ha già bloccato me, il suo blocco resta suo: altrimenti potrei toglierlo io
  insert into public.friendships (user_low, user_high, requested_by, status, blocked_by) values (least(me, p_other), greatest(me, p_other), me, 'blocked', me)
  on conflict (user_low, user_high) do update set status = 'blocked', blocked_by = me, updated_at = now() where public.friendships.status <> 'blocked';
  delete from public.social_follows where (follower_id = me and followed_id = p_other) or (follower_id = p_other and followed_id = me);
  update public.people_hellos set status = 'declined' where status = 'pending' and ((from_user = me and to_user = p_other) or (from_user = p_other and to_user = me));
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public._norm(text), public.people_hints_me(), public.people_hints_set(boolean, text, text[], boolean), public.people_find(text, jsonb), public.people_hello(uuid, text), public.people_hello_list(), public.people_hello_answer(uuid, text) from public, anon;
revoke all on function public._norm(text) from authenticated;
grant execute on function public.people_hints_me(), public.people_hints_set(boolean, text, text[], boolean), public.people_find(text, jsonb), public.people_hello(uuid, text), public.people_hello_list(), public.people_hello_answer(uuid, text) to authenticated;
