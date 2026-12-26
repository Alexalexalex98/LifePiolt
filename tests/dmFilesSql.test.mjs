// Prova la migrazione 0044 (file mandati in chat agli amici) su un Postgres in memoria: li vedono solo le due persone.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
const [A, B, C] = ['a', 'b', 'c'].map((x) => `00000000-0000-0000-0000-0000000000${x}1`);
test('file in chat: solo tra amici, solo chi manda scrive, nessun altro legge', async () => {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint); create table storage.objects (bucket_id text, name text);
    alter table storage.objects enable row level security; grant usage on schema public, auth, storage to authenticated; grant all on storage.objects to authenticated;
    create function public.are_friends(a uuid, b uuid) returns boolean language sql stable as $$ select '${A}'::uuid in (a, b) and '${B}'::uuid in (a, b) $$;
    create table public.dm_messages (id uuid primary key default gen_random_uuid(), sender uuid, recipient uuid, body text not null);`);
  const sql = readFileSync(new URL('../supabase/migrations/0044_dm_files.sql', import.meta.url), 'utf8');
  await db.exec(sql); await db.exec(sql);
  const as = async (u, q) => { await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${u}', false)`); try { return (await db.query(q)).rows; } finally { await db.exec('reset role'); } };
  const put = (u, path) => as(u, `insert into storage.objects values ('dm-files', '${path}')`);
  const see = async (u) => (await as(u, 'select name from storage.objects')).length;
  await put(A, `${A}/${B}/scontrino.pdf`);
  assert.deepEqual([await see(A), await see(B), await see(C)], [1, 1, 0]);
  await assert.rejects(put(A, `${A}/${C}/x.pdf`)); await assert.rejects(put(B, `${A}/${B}/x.pdf`)); await assert.rejects(put(C, `${C}/${A}/x.pdf`)); await assert.rejects(put(A, `${A}/../x.pdf`)); await assert.rejects(put(A, 'boh.pdf'));
  await as(B, 'delete from storage.objects'); assert.equal(await see(A), 1);
  const msg = (path) => db.query(`insert into public.dm_messages (sender, recipient, body, file) values ('${A}', '${B}', 'Lavatrice.pdf', $1)`, [JSON.stringify({ path, name: 'Lavatrice.pdf', kind: 'file' })]);
  await msg(`${A}/${B}/scontrino.pdf`); await assert.rejects(msg(`${C}/${B}/scontrino.pdf`)); await assert.rejects(msg(''));
  await db.query(`insert into public.dm_messages (sender, recipient, body) values ('${A}', '${B}', 'ciao')`);
});
