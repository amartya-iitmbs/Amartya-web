-- Run with content-sync.sh in a disposable PostgreSQL cluster.
\set ON_ERROR_STOP on
set client_min_messages = warning;
do $$ begin
  if current_user <> 'tester' or current_setting('listen_addresses') <> ''
     or current_setting('data_directory') not like '%/amartya-sync.%/db' then
    raise exception 'Use the isolated content-sync.sh test runner';
  end if;
end $$;
create role anon;
create role authenticated;
create role service_role;

\echo Fresh install, repeated sync, editor inserts and updates
\ir ../migrations/0005_sync_content.sql
\ir ../migrations/0006_sync_content.sql
\ir ../migrations/0006_sync_content.sql
set role service_role;
insert into public.events (slug, title, kind)
  values ('first-admin-event', 'First admin title', 'competition');
insert into public.resources (id, title, provider, kind, level, url)
  values ('first-admin-resource', 'First admin resource', 'Provider', 'tool', 'beginner', 'https://example.org/');
update public.events set hidden = true where slug = 'karthik-rangappa-qa';
update public.resources set hidden = true where id = 'damodaran-corporate-finance-online';
update public.site_settings set value = '321' where key = 'stat_projects';
reset role;
\i :revision
do $$ begin
  assert (select seed_managed and title = 'New bootcamp title' from public.events where slug = 'winter-finance-bootcamp-2026');
  assert (select seed_managed and title = 'New course title' from public.resources where id = 'khan-academy-finance');
  assert (select seed_managed and value = '275+' from public.site_settings where key = 'stat_members');
  assert (select not seed_managed and title = 'First admin title' from public.events where slug = 'first-admin-event');
  assert (select not seed_managed and title = 'First admin resource' from public.resources where id = 'first-admin-resource');
  assert (select not seed_managed and value = '321' from public.site_settings where key = 'stat_projects');
end $$;
set role service_role;
-- Even an editor save equal to the current seed counts as a deliberate choice.
update public.events set title = title where slug = 'winter-finance-bootcamp-2026';
insert into public.resources (id, title, provider, kind, level, url)
  values ('khan-academy-finance', 'Saved resource', 'Provider', 'tool', 'beginner', 'https://example.org/')
  on conflict (id) do update set title = excluded.title;
reset role;
-- Simulate a preexisting permissive policy outside the migration's control.
create policy legacy_read on public.events for select to anon, authenticated using (true);
\ir ../migrations/0006_sync_content.sql
set role service_role;
do $$ begin
  assert (select not seed_managed and title = 'New bootcamp title' from public.events where slug = 'winter-finance-bootcamp-2026');
  assert (select not seed_managed and title = 'Saved resource' from public.resources where id = 'khan-academy-finance');
  assert (select count(*) = 1 from public.events where hidden);
  assert (select count(*) = 1 from public.resources where hidden);
end $$;
reset role;
set role anon;
do $$ begin
  assert exists (select from public.events);
  assert exists (select from public.resources);
  assert exists (select from public.site_settings);
  assert not exists (select from public.events where hidden);
  assert not exists (select from public.resources where hidden);
  assert not has_table_privilege('public.events', 'INSERT,UPDATE,DELETE');
end $$;
reset role;
set role authenticated;
do $$ begin
  assert exists (select from public.events);
  assert not exists (select from public.events where hidden);
  assert not exists (select from public.resources where hidden);
  assert not has_table_privilege('public.resources', 'INSERT,UPDATE,DELETE');
end $$;
reset role;

\echo Legacy schema, preserve edits and supplement missing details just once
create database content_legacy;
\connect content_legacy
set client_min_messages = warning;
\i :legacy
alter table public.events alter column start_date set not null, alter column mode set not null;
insert into public.events (slug, title, kind, start_date, mode, links, created_at) values
  ('karthik-rangappa-qa', 'Edited title', 'speaker-session', '2024-12-06', 'online',
   '[{"url":"https://example.org/", "label":"Custom link"}]', '2020-01-01'),
  ('introduction-to-algorithmic-trading-2026', 'Custom title', 'speaker-session', '2026-12-16', 'online',
   '[{"url":"https://www.instagram.com/amartya_iitmbs/p/Dg-z3u2Rzvd/", "label":"Custom label"}]', '2020-01-01');
\ir ../migrations/0006_sync_content.sql
\ir ../migrations/0006_sync_content.sql
do $$ begin
  assert (select not seed_managed and title = 'Edited title' and start_time = '16:00'
    and venue = 'Google Meet' and speakers->0->>'name' = 'Karthik Rangappa'
    and jsonb_array_length(links) = 2 and links->0->>'label' = 'Custom link'
    from public.events where slug = 'karthik-rangappa-qa');
  assert (select title = 'Custom title' and highlights is not null and jsonb_array_length(links) = 1
    and links->0->>'label' = 'Custom label' from public.events where slug = 'introduction-to-algorithmic-trading-2026');
end $$;

\echo Already applied 0005, preserve explicit clears and rows with identical timestamps
create database content_previous;
\connect content_previous
set client_min_messages = warning;
\i :legacy
alter table public.events add start_time text, add end_time text, add venue text,
  add speakers jsonb not null default '[]', add highlights text, add hidden boolean not null default false;
alter table public.resources add hidden boolean not null default false;
insert into public.events (slug, title, kind, start_date) values
  ('winter-finance-bootcamp-2026', 'First admin save', 'bootcamp', '2025-01-02'),
  ('karthik-rangappa-qa', 'Cleared details', 'speaker-session', '2024-12-06');
insert into public.resources (id, title, provider, kind, level, url)
  values ('khan-academy-finance', 'Saved before upgrade', 'Provider', 'tool', 'beginner', 'https://example.org/');
insert into public.site_settings (key, value) values ('stat_members', '260+');
\ir ../migrations/0006_sync_content.sql
\i :revision
do $$ begin
  assert (select not seed_managed and title = 'First admin save' and start_date = '2025-01-02'
    and highlights is null and banner_src is null from public.events where slug = 'winter-finance-bootcamp-2026');
  assert (select start_time is null and venue is null and speakers = '[]' and links = '[]'
    from public.events where slug = 'karthik-rangappa-qa');
  assert (select not seed_managed and title = 'Saved before upgrade' from public.resources where id = 'khan-academy-finance');
  assert (select seed_managed and value = '275+' from public.site_settings where key = 'stat_members');
end $$;
\echo All content migration checks passed.
