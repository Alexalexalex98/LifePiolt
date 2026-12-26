-- «Ci siamo incrociati»: spento di partenza. Avvisa due persone che si conoscono già quando passano a circa 20 metri una dall'altra.
-- Protezioni: l'hanno acceso tutte e due; si conoscono a vicenda (amici, oppure si seguono a vicenda: seguire da soli non basta); maggiorenni; nessun blocco e nessuna delle due ha escluso l'altra.
-- L'avviso arriva a TUTTE E DUE, dopo un'attesa a caso tra 1 e 3 ore, al massimo uno al giorno per coppia, senza dire dove né a che ora. Chi manda la posizione non riceve mai una risposta.
-- Il server tiene una sola posizione a persona, per pochi minuti; gli incroci spariscono dopo 48 ore. Dipende da 0046.
create table if not exists public.people_cross (
  user_id uuid primary key references auth.users (id) on delete cascade,
  enabled boolean not null default false,
  lat double precision, lng double precision, at timestamptz
);
create index if not exists people_cross_at on public.people_cross (at) where at is not null;
create table if not exists public.people_cross_mutes (
  user_id uuid not null references auth.users (id) on delete cascade, other_id uuid not null references auth.users (id) on delete cascade, primary key (user_id, other_id)
);
create table if not exists public.people_crossings (
  user_low uuid not null references auth.users (id) on delete cascade,
  user_high uuid not null references auth.users (id) on delete cascade,
  at timestamptz not null default now(),
  notify_at timestamptz not null,
  notified boolean not null default false,
  primary key (user_low, user_high),
  check (user_low < user_high)
);
alter table public.people_cross enable row level security;
alter table public.people_cross_mutes enable row level security;
alter table public.people_crossings enable row level security;
revoke all on public.people_cross, public.people_cross_mutes, public.people_crossings from anon, authenticated;

create or replace function public._cross_ok(a uuid, b uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select a <> b and not public._blocked(a, b) and public._adult_ok(a) and public._adult_ok(b)
    and (select count(*) from public.people_cross c where c.user_id in (a, b) and c.enabled) = 2
    and not exists (select 1 from public.people_cross_mutes m where (m.user_id = a and m.other_id = b) or (m.user_id = b and m.other_id = a))
    and (public.are_friends(a, b) or (select count(*) from public.social_follows f where f.status = 'accepted' and ((f.follower_id = a and f.followed_id = b) or (f.follower_id = b and f.followed_id = a))) = 2)
$$;
create or replace function public._meters(la1 double precision, lo1 double precision, la2 double precision, lo2 double precision) returns double precision language sql immutable set search_path = '' as $$
  select 12742000 * asin(least(1, sqrt(power(sin(radians(la2 - la1) / 2), 2) + cos(radians(la1)) * cos(radians(la2)) * power(sin(radians(lo2 - lo1) / 2), 2))))
$$;

create or replace function public.people_cross_set(p_on boolean) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  -- spegnere si può sempre, anche con il social sospeso
  if auth.uid() is null then raise exception 'unauthorized' using errcode = 'PT401'; end if;
  if p_on then perform public._require_social(); if not public._adult_ok(auth.uid()) then raise exception 'solo_maggiorenni' using errcode = 'P0001'; end if; end if;
  insert into public.people_cross (user_id, enabled) values (auth.uid(), coalesce(p_on, false)) on conflict (user_id) do update set enabled = excluded.enabled, lat = null, lng = null, at = null;
  if not coalesce(p_on, false) then delete from public.people_crossings where auth.uid() in (user_low, user_high); end if;
  return coalesce(p_on, false);
end $$;

-- Il telefono manda la posizione; non torna mai indietro niente. Posizioni imprecise, troppo frequenti o impossibili (salti oltre 70 m/s) non contano.
create or replace function public.people_cross_ping(p_lat double precision, p_lng double precision, p_acc double precision) returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); c public.people_cross; o record;
begin
  if uid is null then raise exception 'unauthorized' using errcode = 'PT401'; end if;
  if p_lat is null or p_lng is null or p_lat not between -90 and 90 or p_lng not between -180 and 180 or coalesce(p_acc, 999) > 30 then return; end if;
  select * into c from public.people_cross where user_id = uid and enabled for update;
  if not found or not public._adult_ok(uid) then return; end if;
  if c.at is not null and (c.at > now() - interval '20 seconds' or public._meters(c.lat, c.lng, p_lat, p_lng) > 70 * extract(epoch from now() - c.at)) then return; end if;
  update public.people_cross set lat = p_lat, lng = p_lng, at = now() where user_id = uid;
  for o in select x.user_id from public.people_cross x where x.enabled and x.user_id <> uid and x.at > now() - interval '3 minutes'
      and x.lat between p_lat - 0.001 and p_lat + 0.001 and public._meters(x.lat, x.lng, p_lat, p_lng) <= 20 limit 200 loop
    if public._cross_ok(uid, o.user_id) then
      insert into public.people_crossings (user_low, user_high, notify_at) values (least(uid, o.user_id), greatest(uid, o.user_id), now() + make_interval(mins => 60 + floor(random() * 120)::int))
        on conflict (user_low, user_high) do update set at = now(), notify_at = excluded.notify_at, notified = false where public.people_crossings.at < now() - interval '24 hours';
    end if;
  end loop;
end $$;

-- Ogni 10 minuti: manda gli avvisi maturi (ricontrollando tutte le regole) e cancella posizioni e incroci vecchi.
create or replace function public.people_cross_tick() returns integer language plpgsql security definer set search_path = '' as $$
declare r record; n integer := 0; a text; b text;
begin
  update public.people_cross set lat = null, lng = null, at = null where at < now() - interval '10 minutes';
  delete from public.people_crossings where at < now() - interval '48 hours';
  for r in select * from public.people_crossings where not notified and notify_at <= now() for update skip locked loop
    if public._cross_ok(r.user_low, r.user_high) then
      select display_name into a from public.social_profiles where user_id = r.user_low; select display_name into b from public.social_profiles where user_id = r.user_high;
      perform public._push_send(r.user_low, 'Vi siete incrociati', coalesce(b, 'Una persona che conosci') || ' ti è passato vicino. Se ti va, scrivi un messaggio.', jsonb_build_object('kind', 'cross', 'ref', 'people'));
      perform public._push_send(r.user_high, 'Vi siete incrociati', coalesce(a, 'Una persona che conosci') || ' ti è passato vicino. Se ti va, scrivi un messaggio.', jsonb_build_object('kind', 'cross', 'ref', 'people'));
      update public.people_crossings set notified = true where user_low = r.user_low and user_high = r.user_high; n := n + 1;
    else delete from public.people_crossings where user_low = r.user_low and user_high = r.user_high; end if;
  end loop;
  return n;
end $$;

-- Per l'app: se è acceso, con chi mi sono incrociato (solo avvisi già mandati, senza ora) e chi ho escluso.
create or replace function public.people_cross_me() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'unauthorized' using errcode = 'PT401'; end if;
  return jsonb_build_object('enabled', coalesce((select enabled from public.people_cross where user_id = uid), false),
    'met', coalesce((select jsonb_agg(public._card(case when c.user_low = uid then c.user_high else c.user_low end) order by c.notify_at desc) from public.people_crossings c where uid in (c.user_low, c.user_high) and c.notified and public._cross_ok(c.user_low, c.user_high)), '[]'::jsonb),
    'muted', coalesce((select jsonb_agg(jsonb_build_object('user_id', m.other_id, 'display_name', p.display_name)) from public.people_cross_mutes m join public.social_profiles p on p.user_id = m.other_id where m.user_id = uid), '[]'::jsonb));
end $$;
create or replace function public.people_cross_mute(p_user uuid, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'unauthorized' using errcode = 'PT401'; end if;
  if p_on then
    insert into public.people_cross_mutes (user_id, other_id) values (auth.uid(), p_user) on conflict do nothing;
    delete from public.people_crossings where user_low = least(auth.uid(), p_user) and user_high = greatest(auth.uid(), p_user);
  else delete from public.people_cross_mutes where user_id = auth.uid() and other_id = p_user; end if;
end $$;

revoke all on function public._cross_ok(uuid, uuid), public._meters(double precision, double precision, double precision, double precision), public.people_cross_tick() from public, anon, authenticated;
revoke all on function public.people_cross_set(boolean), public.people_cross_ping(double precision, double precision, double precision), public.people_cross_me(), public.people_cross_mute(uuid, boolean) from public, anon;
grant execute on function public.people_cross_set(boolean), public.people_cross_ping(double precision, double precision, double precision), public.people_cross_me(), public.people_cross_mute(uuid, boolean) to authenticated;
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then perform cron.schedule('people-cross', '*/10 * * * *', 'select public.people_cross_tick()'); end if;
end $$;
