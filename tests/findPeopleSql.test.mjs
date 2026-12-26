// Prova le migrazioni 0046, 0047 e 0048 (ricerca per nome e indizi, saluto con limite di 2 messaggi, blocco, «Ci siamo incrociati») su un Postgres in memoria.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
const db = new PGlite(); const eq = assert.deepEqual;
await db.exec(`
create role anon; create role authenticated; create schema auth; create schema storage;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, created_at timestamptz not null default now());
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint);
create table storage.objects (bucket_id text, name text, owner uuid); alter table storage.objects enable row level security;
create function storage.foldername(n text) returns text[] language sql as $$ select string_to_array(n, '/') $$;
create publication supabase_realtime;
create table public.profiles (user_id uuid primary key, nome text, cognome text, data_nascita date);
create table public.pushes (n serial primary key, u uuid, title text, body text, data jsonb);
create function public._push_send(p_user uuid, p_title text, p_body text, p_data jsonb) returns void language sql security definer as $$ insert into public.pushes (u, title, body, data) values (p_user, p_title, p_body, p_data) $$;
create function public.gen_random_bytes(n int) returns bytea language sql as $$ select decode(md5(random()::text), 'hex') $$;
grant usage on schema public, auth, storage to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant all on functions to anon, authenticated;`);
for (const f of ['0004_social', '0006_identity', '0007_friends_messages', '0035_people_privacy', '0036_people_details', '0037_people_following', '0039_content_reports', '0040_age_and_moderation', '0041_lifeclub_server', '0044_dm_files', '0045_dm_timed', '0046_find_people', '0046_find_people', '0047_crossings', '0047_crossings', '0048_find_look_live', '0048_find_look_live'])
  await db.exec(readFileSync(new URL(`../supabase/migrations/${f}.sql`, import.meta.url), 'utf8'));
const P = { me: ['Alex Rossi', 28], g1: ['Giulia Bianchi', 25], g2: ['Giulia Neri', 31], g3: ['Mària Giulìa Verdi', 40], teen: ['Giulia Piccola', 17], priv: ['Giulia Nascosta', 30], pal: ['Paolo Blu', 33] };
const U = {}; let i = 0;
const as = async (u, q, a) => { await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${U[u]}', false)`); try { return (await db.query(q, a)).rows; } finally { await db.exec('reset role'); } };
const call = async (u, fn, ...a) => (await as(u, `select public.${fn}(${a.map((_, k) => `$${k + 1}`).join(', ')}) as r`, a))[0].r;
for (const [k, [n, age]] of Object.entries(P)) {
  U[k] = `00000000-0000-0000-0000-0000000000${(++i).toString(16).padStart(2, '0')}`;
  await db.exec(`insert into auth.users (id) values ('${U[k]}'); insert into public.profiles values ('${U[k]}', '${n}', '', (current_date - make_interval(years => ${age}, days => 3))::date)`);
  await call(k, 'people_me', n);
}
const clue = (l, w, near = []) => ({ l, w, near });
const find = (u, name, c = []) => call(u, 'people_find', name, JSON.stringify(c));
const names = (r) => r.map((x) => x.display_name);
const fails = (p, re) => assert.rejects(p, (e) => re.test(e.message) || assert.fail(e.message));
const calm = () => db.exec('delete from public.people_search_log');

test('trovo Giulia dai canguri: conta solo ciò che ha scelto di mostrare', async () => {
  await call('priv', 'people_set_privacy', false, false);
  await call('g1', 'people_hints_set', false, 'Lugano', ['Canguri'], true); // scritto ma non acceso
  let r = await find('me', 'giulia', [clue('canguri', 'cangur', ['animal'])]); eq(r, []); // con un indizio conta solo chi ha acceso «Trovami»
  r = await find('me', 'giulia'); eq(names(r).sort(), ['Giulia Bianchi', 'Giulia Neri', 'Mària Giulìa Verdi']); assert.ok(r.every((x) => x.score === 0)); // solo nome: niente minorenni né profili privati
  await call('g1', 'people_hints_set', true, 'Lugano', ['Canguri', ' ', 'Yoga'], true); await call('g2', 'people_hints_set', true, '', ['Animali'], true); await call('g3', 'people_hints_set', true, '', [], true);
  await as('g3', `insert into public.social_posts (author_id, author_name, body) values ('${U.g3}', 'x', 'Ho visto un canguro allo zoo!')`);
  r = await find('me', 'Giulia', [clue('canguri', 'cangur', ['animal']), clue('Lugano', 'lugan')]);
  eq(r.map((x) => [x.display_name, x.score, x.matched, x.near]), [['Giulia Bianchi', 9, ['canguri', 'Lugano'], []], ['Mària Giulìa Verdi', 3, ['canguri'], []], ['Giulia Neri', 1, [], ['canguri']]]);
  await as('g3', `update public.social_posts set audience = 'followers'`); eq((await find('me', 'maria verdi', [clue('canguri', 'cangur')]))[0].score, 0); // post solo per chi segue: non conta
  assert.ok(!JSON.stringify(r).includes('Lugano"}')); eq(Object.keys(r[0]).some((k) => /city|interest|lat|mail|nascita/.test(k)), false);
});
test('niente elenchi e niente abusi: serve il nome, freno alle ricerche, solo maggiorenni, simboli innocui', async () => {
  await calm(); await fails(find('me', '', [clue('Lugano', 'lugan')]), /servono_due_indizi/); await fails(find('me', '%', [clue('Lugano', 'lugan'), clue('lugano', 'lugan')]), /servono_due_indizi/); await fails(find('me', 'g'), /serve_il_nome/);
  await fails(find('teen', 'alex'), /solo_maggiorenni/); await fails(call('teen', 'people_hints_set', true, '', [], true), /solo_maggiorenni/);
  eq((await find('me', 'giulia', [clue('x', '.*(')])).every((x) => x.score === 0), true); eq((await find('me', 'giulia', { a: 1 })).length, 3);
  for (let k = 0; k < 8; k += 1) await find('me', 'giulia'); await fails(find('me', 'giulia'), /troppe_ricerche/); await calm();
});
const L = (l, f) => ({ l, w: '', f, near: [] });
test('senza nome: aspetto e interessi, solo tra chi ha acceso «Trovami»', async () => {
  await calm(); await call('g1', 'people_look_set', ['occhi:azzurri', 'capelli:biondi', 'segno:occhiali', 'pelle:x', 'occhi:<b>']); await call('g2', 'people_look_set', ['occhi:verdi', 'capelli:biondi']); await call('pal', 'people_look_set', ['occhi:azzurri', 'capelli:biondi']);
  eq((await call('g1', 'people_hints_me')).look.sort(), ['capelli:biondi', 'occhi:azzurri', 'segno:occhiali']); await fails(call('teen', 'people_look_set', ['occhi:verdi']), /solo_maggiorenni/);
  let r = await find('me', '', [L('occhi azzurri', 'occhi:azzurri'), L('capelli biondi', 'capelli:biondi')]); eq(r.map((x) => [x.display_name, x.matched]), [['Giulia Bianchi', ['occhi azzurri', 'capelli biondi']]]); // «pal» non l'ha acceso; Neri ha gli occhi verdi
  assert.ok(!('look' in r[0])); r = await find('me', '', [clue('canguri', 'cangur'), L('biondi', 'capelli:biondi')]); eq(names(r), ['Giulia Bianchi']);
  await fails(find('me', '', [L('biondi', 'capelli:biondi')]), /servono_due_indizi/); eq(await find('me', '', [L('rossi', 'capelli:rossi'), clue('canguri', 'cangur')]), []);
  r = await find('me', 'giulia', [L('occhi verdi', 'occhi:verdi')]); eq([r[0].display_name, r[0].matched, r.at(-1).display_name], ['Giulia Neri', ['occhi verdi'], 'Giulia Bianchi']); // chi ha un altro colore scende
  await call('g1', 'people_hints_set', false, 'Lugano', ['Canguri', 'Yoga'], true); eq(await find('me', '', [clue('canguri', 'cangur'), L('biondi', 'capelli:biondi')]), []); await call('g1', 'people_hints_set', true, 'Lugano', ['Canguri', 'Yoga'], true); eq((await call('g1', 'people_hints_me')).look.length, 3); await calm();
});
test('due contatti in comune alzano il risultato', async () => {
  await call('me', 'people_follow', U.pal); await call('g2', 'people_follow', U.pal); const r = await find('me', 'giulia'); eq([r[0].display_name, r[0].common], ['Giulia Neri', 1]);
});
test('saluto: massimo 2 messaggi, niente link, chi rifiuta non lo fa sapere', async () => {
  await fails(call('me', 'people_hello', U.g1, 'guarda www.sito.com'), /niente_link/); await fails(call('me', 'people_hello', U.teen, 'ciao'), /saluti_chiusi/); await fails(call('me', 'people_hello', U.priv, 'ciao'), /saluti_chiusi/); await fails(call('teen', 'people_hello', U.g1, 'ciao'), /solo_maggiorenni/);
  eq(await call('me', 'people_hello', U.g1, 'Ci siamo visti allo zoo, parlavi di canguri'), 1); eq(await call('me', 'people_hello', U.g1, 'Sono quello con la giacca rossa'), 2); await fails(call('me', 'people_hello', U.g1, 'ehi'), /saluti_finiti/);
  const [h] = await call('g1', 'people_hello_list'); eq([h.display_name, h.hello.length], ['Alex Rossi', 2]); eq((await db.query('select title, body from public.pushes')).rows, [{ title: 'Un saluto da Alex Rossi', body: 'Leggilo e decidi tu se rispondere.' }]);
  await assert.rejects(as('me', `insert into public.dm_messages (sender, recipient, body) values ('${U.me}', '${U.g1}', 'x')`)); await assert.rejects(as('me', 'select * from public.people_hellos'));
  await call('g2', 'people_hello', U.g3, 'ciao'); await call('g3', 'people_hello_answer', U.g2, 'decline'); eq(await call('g2', 'people_hello', U.g3, 'ci sei?'), 2); eq(await call('g3', 'people_hello_list'), []);
  await fails(call('g1', 'people_hello', U.me, 'ciao'), /ti_ha_gia_scritto/); await fails(call('g2', 'people_hello_answer', U.me, 'accept'), /saluto_non_trovato/);
  await call('g1', 'people_hello_answer', U.me, 'accept');
  eq((await as('g1', 'select body from public.dm_messages order by created_at')).map((x) => x.body), ['Ci siamo visti allo zoo, parlavi di canguri', 'Sono quello con la giacca rossa']);
  await as('g1', `insert into public.dm_messages (sender, recipient, body) values ('${U.g1}', '${U.me}', 'Certo!')`); await fails(call('me', 'people_hello', U.g1, 'x'), /gia_amici/);
  await call('g2', 'people_hints_set', true, '', [], false); await fails(call('me', 'people_hello', U.g2, 'ciao'), /saluti_chiusi/); eq((await find('me', 'giulia neri'))[0].can_hello, false);
});
test('al massimo 5 persone nuove al giorno', async () => {
  await db.exec(`update public.people_hellos set created_at = now()`); for (let k = 0; k < 5; k += 1) await db.exec(`insert into auth.users (id) values ('00000000-0000-0000-0000-0000000001${k}0'); insert into public.people_hellos values ('${U.pal}', '00000000-0000-0000-0000-0000000001${k}0', 'x')`);
  await fails(call('pal', 'people_hello', U.g3, 'ciao'), /troppi_saluti/);
});
const place = [46.0037, 8.9511]; const ping = (u, dLat = 0, acc = 8) => call(u, 'people_cross_ping', place[0] + dLat, place[1], acc);
const later = (m) => db.exec(`update public.people_cross set at = at - interval '${m} minutes'`);
const met = async () => (await db.query('select * from public.people_crossings')).rows;
test('incrociati: spento di partenza, serve che lo accendano tutti e due e si conoscano a vicenda', async () => {
  eq((await call('me', 'people_cross_me')).enabled, false); await ping('me'); await ping('g1'); eq((await db.query('select 1 from public.people_cross where lat is not null')).rows.length, 0);
  await call('me', 'people_cross_set', true); await ping('me'); await ping('g1'); eq(await met(), []); // solo uno acceso
  await fails(call('teen', 'people_cross_set', true), /solo_maggiorenni/);
  await call('pal', 'people_cross_set', true); await ping('pal'); eq(await met(), []); // io lo seguo, lui no: niente
  await call('pal', 'people_follow', U.me); await later(1); await ping('pal'); eq((await met()).length, 1); await db.exec('delete from public.people_crossings');
  await call('g1', 'people_cross_set', true); await ping('g1'); eq((await met()).length, 1); // amici
});
test('l\'avviso arriva subito a tutti e due, senza luogo né ora, e si ripete solo dopo 3 ore lontani', async () => {
  await call('pal', 'people_cross_set', false); await db.exec('delete from public.pushes; delete from public.people_crossings'); await later(1); await ping('me'); await later(0.5); await ping('g1');
  const p = (await db.query('select u, title, body from public.pushes')).rows; eq(p.map((x) => x.u).sort(), [U.me, U.g1].sort()); assert.ok(p.every((x) => !/Lugano|\d\d[:.]\d\d|46/.test(x.title + x.body)));
  eq((await call('me', 'people_cross_me')).met.map((x) => [x.display_name, x.can_live]), [['Giulia Bianchi', true]]); await later(1); await ping('me'); await later(0.5); await ping('g1'); eq((await db.query('select 1 from public.pushes')).rows.length, 2);
  await db.exec(`update public.people_crossings set at = at - interval '4 hours'`); eq((await call('me', 'people_cross_me')).met[0].can_live, false); await later(1); await ping('me'); await later(0.5); await ping('g1'); eq((await db.query('select 1 from public.pushes')).rows.length, 4);
});
const live = (u, to) => call(u, 'people_live_start', U[to], place[0], place[1], 9);
test('posizione in tempo reale: solo dopo un incrocio, solo a quella persona, 15 minuti, si ferma subito', async () => {
  await fails(live('me', 'pal'), /non_incrociati/); await fails(live('me', 'teen'), /non_incrociati/); await fails(live('g2', 'g1'), /non_incrociati/); await assert.rejects(as('g1', 'select * from public.people_live'));
  await db.exec('delete from public.pushes'); const t = new Date(await live('me', 'g1')); assert.ok(t - Date.now() < 15.1 * 60000 && t - Date.now() > 14 * 60000); await live('me', 'g1'); eq((await db.query('select title from public.pushes')).rows, [{ title: 'Alex Rossi ti mostra dove si trova' }]);
  const l = await call('g1', 'people_live_list'); eq([l.mine, l.to_me.length, l.to_me[0].lat], [[], 1, place[0]]); eq((await call('me', 'people_live_list')).to_me, []); eq((await call('g3', 'people_live_list')).to_me, []); // lei vede me, io non vedo lei
  eq(await call('me', 'people_live_ping', 46.1, 8.9, 5), 1); eq((await call('g1', 'people_live_list')).to_me[0].lat, 46.1); eq(await call('g1', 'people_live_ping', 46.1, 8.9, 5), 0);
  await call('me', 'people_live_stop'); eq((await call('g1', 'people_live_list')).to_me, []);
  await live('me', 'g1'); await db.exec(`update public.people_live set until = now()`); eq((await call('g1', 'people_live_list')).to_me, []); eq(await call('me', 'people_live_ping', 46.1, 8.9, 5), 0);
  const rows = async () => (await db.query('select 1 from public.people_live')).rows.length; await live('me', 'g1'); await call('g1', 'people_cross_mute', U.me, true); eq(await rows(), 0); await call('g1', 'people_cross_mute', U.me, false);
  await later(1); await ping('me'); await later(0.5); await ping('g1'); await live('me', 'g1'); await call('g1', 'people_cross_set', false); eq(await rows(), 0); await call('g1', 'people_cross_set', true);
});
test('20 metri, posizioni imprecise o impossibili, e poi si cancella tutto', async () => {
  const fresh = async (d, acc) => { await db.exec(`delete from public.people_crossings; update public.people_cross set lat = null, lng = null, at = null`); await ping('me'); await ping('g1', d, acc); return (await met()).length; };
  eq(await fresh(0.00016), 1); eq(await fresh(0.00025), 0); eq(await fresh(0, 60), 0); // 18 m sì, 28 m no, GPS impreciso no
  await db.exec(`delete from public.people_crossings; update public.people_cross set lat = 45, at = now() - interval '1 minute' where user_id = '${U.g1}'`); await ping('g1'); eq(await met(), []); // salto di 100 km in un minuto: posizione finta
  await later(11); await db.query('select public.people_cross_tick()'); eq((await db.query('select 1 from public.people_cross where lat is not null or at is not null')).rows, []);
});
test('escludere, bloccare o spegnere ferma tutto, anche un avviso già in attesa', async () => {
  const pair = async () => { await db.exec(`delete from public.people_crossings; update public.people_cross set at = null`); await ping('me'); await ping('g1'); return (await met()).length; };
  eq(await pair(), 1); await call('g1', 'people_cross_mute', U.me, true); eq(await met(), []); eq(await pair(), 0); await call('g1', 'people_cross_mute', U.me, false); eq(await pair(), 1);
  await call('g1', 'people_cross_set', false); eq(await met(), []); await call('g1', 'people_cross_set', true); eq(await pair(), 1);
  await live('me', 'g1'); await db.exec('delete from public.pushes'); await call('g1', 'friend_block', U.me); eq((await call('g1', 'people_live_list')).to_me, []); eq((await call('me', 'people_cross_me')).met, []); await fails(live('me', 'g1'), /non_incrociati/); eq(await pair(), 0); eq((await db.query('select 1 from public.pushes')).rows, []);
});
test('chi è bloccato non trova più la persona da nessuna parte, e non può togliersi il blocco', async () => {
  await calm(); const code = (await call('g1', 'people_me', null)).code; await as('g1', `insert into public.social_posts (author_id, author_name, body) values ('${U.g1}', 'x', 'ciao')`);
  eq(names(await find('me', 'giulia')).includes('Giulia Bianchi'), false); eq(names(await call('me', 'people_search', 'giulia bianchi')), []); await fails(call('me', 'people_preview', U.g1), /non_visibile/); await fails(call('me', 'people_by_code', code), /codice_non_valido/); await fails(call('me', 'people_follow', U.g1), /non_visibile/); await fails(call('me', 'people_hello', U.g1, 'x'), /saluti_chiusi/);
  const seen = async (u) => [(await as(u, `select 1 from public.social_profiles where user_id = '${U.g1}'`)).length, (await as(u, `select 1 from public.social_posts where author_id = '${U.g1}'`)).length]; eq(await seen('me'), [0, 0]); eq(await seen('pal'), [1, 1]);
  await call('me', 'friend_block', U.g1); await call('me', 'friend_remove', U.g1); eq(await seen('me'), [0, 0]);
});
test('foto che si apre 1, 2 o 3 volte: il server conta', async () => {
  const [a, b] = [U.g2, U.g3]; await db.exec(`insert into public.friendships (user_low, user_high, requested_by, status) values ('${a}', '${b}', '${a}', 'accepted')`);
  const send = async (n) => (await as('g2', `insert into public.dm_messages (sender, recipient, body, file, once, max_views, views) values ('${a}', '${b}', 'f', '{"path":"${a}/${b}/f${n}.jpg","name":"f","kind":"image"}', true, ${n}, 1) returning id, views`))[0];
  for (const n of [1, 2, 3]) { const m = await send(n); eq(m.views, 0); eq(await call('g2', 'dm_open_left', m.id), -1); for (let k = n - 1; k >= 0; k -= 1) { eq((await db.query(`select opened_at from public.dm_messages where id = '${m.id}'`)).rows[0].opened_at, null); eq(await call('g3', 'dm_open_left', m.id), k); } eq(await call('g3', 'dm_open_left', m.id), -1); eq(await call('g3', 'dm_open_once', m.id), false); }
  await assert.rejects(send(4)); await assert.rejects(send(0));
});
