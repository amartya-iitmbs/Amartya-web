/**
 * Generates supabase/migrations/0006_sync_content.sql from the site's content.
 *
 *   npm run content:migration
 *
 * The first run adopts matching rows from earlier versions. Later runs update
 * only file-managed entries. Ordinary inserts and updates belong to editors.
 *
 * Node 22.6+ strips the TypeScript types from the content files on import.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = (p) => import(pathToFileURL(path.join(root, p)).href);

const { eventsData, recordedEvents } = await load('src/content/events.ts');
const { resourcesData } = await load('src/content/resources.ts');
const { statsData } = await load('src/content/stats.ts');
const { siteConfig } = await load('src/config/site.ts');

const q = (v) => (v === undefined || v === null || v === '' ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const text = (v) => (v ? q(v) : "''");
const b = (v) => (v ? 'true' : 'false');
const arr = (a) => `array[${(a ?? []).map(q).join(', ')}]::text[]`;
const json = (v) => `${q(JSON.stringify(v ?? []))}::jsonb`;

const EVENT_COLUMNS = [
  'slug', 'title', 'kind', 'summary', 'start_date', 'end_date', 'start_time', 'end_time', 'mode', 'venue',
  'speakers', 'highlights', 'banner_src', 'banner_alt', 'banner_width', 'banner_height', 'links',
  'registration_url', 'featured',
];
const events = [...eventsData, ...recordedEvents];
const eventRows = events.map(
  (e) =>
    `  (${[
      q(e.slug), q(e.title), q(e.kind), text(e.summary), q(e.startDate), q(e.endDate), q(e.startTime), q(e.endTime),
      q(e.mode), q(e.venue), json(e.speakers), q(e.highlights),
      q(e.banner?.src), q(e.banner?.alt), e.banner?.width ?? 'null', e.banner?.height ?? 'null',
      json(e.links), q(e.registrationUrl), b(e.featured),
    ].join(', ')})`
);

const RESOURCE_COLUMNS = [
  'id', 'title', 'provider', 'kind', 'level', 'url', 'description', 'topics', 'image_src', 'image_alt', 'featured', 'sort_order',
];
const resourceRows = resourcesData.map(
  (r, i) =>
    `  (${[
      q(r.id), q(r.title), q(r.provider), q(r.kind), q(r.level), q(r.url), text(r.description),
      arr(r.topics), q(r.image?.src), q(r.image?.alt), b(r.featured), i,
    ].join(', ')})`
);

const c = siteConfig.contacts;
const settings = [
  ['contact_email', c.email],
  ['society_email', c.societyEmail],
  ['instagram_url', c.instagramUrl],
  ['instagram_handle', c.instagramHandle],
  ['linkedin_url', c.linkedinUrl],
  ['bootcamp_schedule_url', c.bootcampScheduleUrl],
  ...statsData.items.map((s) => [`stat_${s.id.replace(/-/g, '_')}`, `${s.numericValue}${s.suffix ?? ''}`]),
].map(([k, v]) => `  (${q(k)}, ${q(v)})`);

const KINDS = "('bootcamp','workshop','competition','speaker-session','case-study','orientation')";

// Before 0005 the site supplemented older rows with missing details and links.
// Preserve that behavior once. Never infer a missing field from a NULL or []
// on a schema where an editor could already have cleared it.
const eventBackfill = `
update public.events as e set
  start_time = case when e.start_date is not null and not ('start_time' = any(old.fields)) then s.start_time else e.start_time end,
  end_time = case when e.start_date is not null and not ('end_time' = any(old.fields)) then s.end_time else e.end_time end,
  venue = case when 'venue' = any(old.fields) then e.venue else s.venue end,
  speakers = case when 'speakers' = any(old.fields) then e.speakers else s.speakers end,
  highlights = case when 'highlights' = any(old.fields) then e.highlights else s.highlights end,
  banner_src = coalesce(e.banner_src, s.banner_src),
  banner_alt = case when e.banner_src is null then s.banner_alt else e.banner_alt end,
  banner_width = case when e.banner_src is null then s.banner_width else e.banner_width end,
  banner_height = case when e.banner_src is null then s.banner_height else e.banner_height end,
  links = case when jsonb_typeof(e.links) = 'array' then e.links || coalesce((
    select jsonb_agg(link order by position)
    from jsonb_array_elements(s.links) with ordinality as source(link, position)
    where not e.links @> jsonb_build_array(jsonb_build_object('url', link->'url'))
  ), '[]'::jsonb) else e.links end
from pg_temp.seed_events as s, pg_temp.prior_event_columns as old
where e.slug = s.slug and not ('hidden' = any(old.fields));
`;

function sync(table, columns, rows) {
  const [key, ...fields] = columns;
  const names = columns.join(', ');
  const tuple = (alias) => `row(${fields.map((field) => `${alias}.${field}`).join(', ')})`;
  return `create temporary table seed_${table} on commit drop as
  select ${names} from public.${table} with no data;
insert into pg_temp.seed_${table} values
${rows.join(',\n')};
${table === 'events' ? eventBackfill : ''}
-- NULL exists only during the upgrade. Adopt an exact, visible match once.
update public.${table} as t set seed_managed = true
from pg_temp.seed_${table} as s
where t.seed_managed is null${table === 'site_settings' ? '' : ' and not t.hidden'} and t.${key} = s.${key}
  and ${tuple('t')}
      is not distinct from ${tuple('s')};
update public.${table} set seed_managed = false where seed_managed is null;
alter table public.${table}
  alter column seed_managed set default false,
  alter column seed_managed set not null;

insert into public.${table} as t (${names}, seed_managed)
select ${names}, true from pg_temp.seed_${table}
on conflict (${key}) do update set
${fields.map((field) => `  ${field} = excluded.${field},`).join('\n')}
  updated_at = now()
where t.seed_managed
  and ${tuple('t')}
      is distinct from ${tuple('excluded')};`;
}

const sql = `-- 0006_sync_content.sql
-- GENERATED by scripts/build-content-migration.mjs. Edit the content files, not this.
--
-- Standalone setup or upgrade: ${eventRows.length} events, ${resourceRows.length} resources, ${settings.length} settings.
--
-- Run this whole transaction, including the triggers at the end. On upgrade,
-- only exact visible matches become file-managed. Review any differences
-- manually. After upgrade, an editor's first save permanently opts a row out
-- of seed updates, even when the saved values match the files.
--
-- Public readers see published rows and site settings. The server uses the
-- service role to read hidden rows and save admin changes.

begin;

-- 1. Tables -----------------------------------------------------------
create table if not exists public.events (
  id               uuid primary key default gen_random_uuid(),
  slug             text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title            text not null,
  kind             text not null,
  summary          text not null default '',
  start_date       date,
  end_date         date,
  mode             text check (mode in ('online','offline','hybrid')),
  banner_src       text,
  banner_alt       text,
  banner_width     int,
  banner_height    int,
  links            jsonb not null default '[]'::jsonb,
  registration_url text,
  featured         boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);

create table if not exists public.resources (
  id          text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title       text not null,
  provider    text not null,
  kind        text not null check (kind in ('playlist','course','book','reading','tool')),
  level       text not null check (level in ('beginner','intermediate','advanced')),
  url         text not null check (url ~ '^https://'),
  description text not null default '',
  topics      text[] not null default '{}',
  image_src   text,
  image_alt   text,
  featured    boolean not null default false,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.site_settings (
  key        text primary key,
  value      text not null,
  updated_at timestamptz not null default now()
);

-- 2. Transactional upgrade and sync. Lock before inspecting schema or
-- replacing triggers so concurrent editor writes cannot bypass them.
lock table public.events, public.resources, public.site_settings in access exclusive mode;
create temporary table prior_event_columns on commit drop as
  select array_agg(attname::text) as fields
  from pg_catalog.pg_attribute
  where attrelid = 'public.events'::regclass and attnum > 0 and not attisdropped;

alter table public.events
  add column if not exists start_time text check (start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  add column if not exists end_time   text check (end_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  add column if not exists venue      text,
  add column if not exists speakers   jsonb not null default '[]'::jsonb,
  add column if not exists highlights text,
  add column if not exists hidden     boolean not null default false,
  add column if not exists seed_managed boolean;

alter table public.resources
  add column if not exists hidden boolean not null default false,
  add column if not exists seed_managed boolean;

alter table public.site_settings add column if not exists seed_managed boolean;

-- Some past sessions have no confirmed date or mode.
alter table public.events alter column start_date drop not null;
alter table public.events alter column mode drop not null;
alter table public.events alter column mode drop default;

-- Orientations are a kind of event too.
alter table public.events drop constraint if exists events_kind_check;
alter table public.events add constraint events_kind_check check (kind in ${KINDS});

create index if not exists events_start_date_idx on public.events (start_date desc);
create index if not exists resources_sort_idx    on public.resources (sort_order, title);

drop trigger if exists events_updated_at        on public.events;
drop trigger if exists resources_updated_at     on public.resources;
drop trigger if exists site_settings_updated_at on public.site_settings;

-- 3. Read-only public access --------------------------------------------
alter table public.events        enable row level security;
alter table public.resources     enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "public read events"        on public.events;
drop policy if exists "public read resources"     on public.resources;
drop policy if exists "public read site_settings" on public.site_settings;
create policy "public read events"        on public.events        for select to anon, authenticated using (not hidden);
create policy "public read resources"     on public.resources     for select to anon, authenticated using (not hidden);
create policy "public read site_settings" on public.site_settings for select to anon, authenticated using (true);

-- A permissive policy from an older installation must not expose hidden rows.
drop policy if exists "published events only" on public.events;
drop policy if exists "published resources only" on public.resources;
create policy "published events only" on public.events as restrictive for select to anon, authenticated using (not hidden);
create policy "published resources only" on public.resources as restrictive for select to anon, authenticated using (not hidden);

drop policy if exists "manage events" on public.events;
drop policy if exists "manage resources" on public.resources;
drop policy if exists "manage settings" on public.site_settings;
create policy "manage events" on public.events for all to service_role using (true) with check (true);
create policy "manage resources" on public.resources for all to service_role using (true) with check (true);
create policy "manage settings" on public.site_settings for all to service_role using (true) with check (true);

revoke all on public.events, public.resources, public.site_settings from public, anon, authenticated;
grant select on public.events, public.resources, public.site_settings to anon, authenticated;
grant select, insert, update, delete on public.events, public.resources, public.site_settings to service_role;

-- 4. Image storage ---------------------------------------------------------
-- Public to view; only the server's secret key can add files (no insert policy).
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('event-images', 'event-images', true, 3145728, array['image/webp', 'image/jpeg', 'image/png'])
    on conflict (id) do nothing;
  end if;
end $$;

-- 5. Content --------------------------------------------------------------
${sync('events', EVENT_COLUMNS, eventRows)}

${sync('resources', RESOURCE_COLUMNS, resourceRows)}

${sync('site_settings', ['key', 'value'], settings)}

-- 6. All writes outside the locked seed transaction belong to editors.
create or replace function public.mark_content_edited()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.seed_managed := false;
  new.updated_at := now();
  return new;
end; $$;

create trigger events_updated_at before insert or update on public.events
  for each row execute function public.mark_content_edited();
create trigger resources_updated_at before insert or update on public.resources
  for each row execute function public.mark_content_edited();
create trigger site_settings_updated_at before insert or update on public.site_settings
  for each row execute function public.mark_content_edited();

commit;

-- Let the API see the new columns straight away.
notify pgrst, 'reload schema';

select 'events' as content, count(*) from public.events
union all select 'resources', count(*) from public.resources
union all select 'site settings', count(*) from public.site_settings;
`;

const out = path.join(root, 'supabase/migrations/0006_sync_content.sql');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, sql);
console.log(`Wrote ${path.relative(root, out)}: ${eventRows.length} events, ${resourceRows.length} resources, ${settings.length} settings`);
