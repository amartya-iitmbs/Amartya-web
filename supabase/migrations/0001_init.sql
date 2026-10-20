-- 0001_init.sql — Initial schema, RLS policies, and new-user trigger

-- 1. Profiles table
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  student_id  text unique not null,
  email       text unique not null,
  level       text not null check (level in ('Foundation','Diploma','BSc Degree','BS Degree')),
  program     text not null check (program in ('Data Science & Applications','Electronic Systems','Management','Aerospace')),
  consent_at  timestamptz not null default now(),
  created_at  timestamptz not null default now()
);

-- 2. Staff roles table
create table if not exists public.staff_roles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  role       text not null check (role in ('owner','editor','mentor','viewer')),
  created_at timestamptz not null default now()
);

-- 3. Events, cohorts, sessions
create table if not exists public.events (
  id         uuid primary key default gen_random_uuid(),
  slug       text unique not null,
  title      text not null,
  kind       text not null,
  summary    text,
  starts_on  date not null,
  ends_on    date,
  mode       text not null default 'online'
);

create table if not exists public.cohorts (
  id        uuid primary key default gen_random_uuid(),
  event_id  uuid not null references public.events(id) on delete cascade,
  name      text not null,
  capacity  int,
  is_open   boolean not null default false
);

create table if not exists public.sessions (
  id               uuid primary key default gen_random_uuid(),
  cohort_id        uuid not null references public.cohorts(id) on delete cascade,
  title            text not null,
  summary          text,
  starts_at        timestamptz not null,
  duration_minutes int not null default 60,
  mode             text not null default 'online',
  join_url         text,
  recap_url        text,
  speaker          text
);

-- 4. Enrollments & attendance
create table if not exists public.enrollments (
  id         uuid primary key default gen_random_uuid(),
  cohort_id  uuid not null references public.cohorts(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  status     text not null default 'registered'
             check (status in ('registered','waitlist','withdrawn','completed')),
  created_at timestamptz not null default now(),
  unique (cohort_id, user_id)
);

create table if not exists public.attendance (
  session_id uuid not null references public.sessions(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  present    boolean not null default false,
  marked_by  uuid references auth.users(id),
  marked_at  timestamptz not null default now(),
  primary key (session_id, user_id)
);

-- 5. Audit log
create table if not exists public.audit_log (
  id        bigserial primary key,
  actor     uuid references auth.users(id),
  action    text not null,
  entity    text not null,
  entity_id text,
  at        timestamptz not null default now(),
  meta      jsonb
);

-- Indexes
create index if not exists idx_enrollments_user_id on public.enrollments (user_id);
create index if not exists idx_sessions_cohort_starts on public.sessions (cohort_id, starts_at);
create index if not exists idx_attendance_user_id on public.attendance (user_id);

-- Enable RLS
alter table public.profiles    enable row level security;
alter table public.staff_roles enable row level security;
alter table public.events      enable row level security;
alter table public.cohorts     enable row level security;
alter table public.sessions    enable row level security;
alter table public.enrollments enable row level security;
alter table public.attendance  enable row level security;
alter table public.audit_log   enable row level security;

-- Helper function: is caller staff?
create or replace function public.is_staff(min_role text default 'viewer')
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.staff_roles r
    where r.user_id = auth.uid()
      and case min_role
            when 'viewer' then true
            when 'mentor' then r.role in ('mentor','editor','owner')
            when 'editor' then r.role in ('editor','owner')
            when 'owner'  then r.role = 'owner'
          end
  );
$$;

-- RLS Policies
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for select using (id = auth.uid() or public.is_staff('viewer'));

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "members read events" on public.events;
create policy "members read events" on public.events
  for select to authenticated using (true);

drop policy if exists "members read cohorts" on public.cohorts;
create policy "members read cohorts" on public.cohorts
  for select to authenticated using (true);

drop policy if exists "members read sessions" on public.sessions;
create policy "members read sessions" on public.sessions
  for select to authenticated using (true);

drop policy if exists "editors write events" on public.events;
create policy "editors write events" on public.events
  for all using (public.is_staff('editor')) with check (public.is_staff('editor'));

drop policy if exists "editors write sessions" on public.sessions;
create policy "editors write sessions" on public.sessions
  for all using (public.is_staff('editor')) with check (public.is_staff('editor'));

drop policy if exists "own enrollments" on public.enrollments;
create policy "own enrollments" on public.enrollments
  for select using (user_id = auth.uid() or public.is_staff('viewer'));

drop policy if exists "self enrol" on public.enrollments;
create policy "self enrol" on public.enrollments
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.cohorts c where c.id = cohort_id and c.is_open)
  );

drop policy if exists "own attendance" on public.attendance;
create policy "own attendance" on public.attendance
  for select using (user_id = auth.uid() or public.is_staff('viewer'));

drop policy if exists "staff mark attendance" on public.attendance;
create policy "staff mark attendance" on public.attendance
  for all using (public.is_staff('mentor')) with check (public.is_staff('mentor'));

drop policy if exists "owner reads roles" on public.staff_roles;
create policy "owner reads roles" on public.staff_roles
  for select using (public.is_staff('owner'));

drop policy if exists "owner manages roles" on public.staff_roles;
create policy "owner manages roles" on public.staff_roles
  for all using (public.is_staff('owner')) with check (public.is_staff('owner'));

drop policy if exists "owner reads audit" on public.audit_log;
create policy "owner reads audit" on public.audit_log
  for select using (public.is_staff('owner'));

-- Trigger function for creating profile and assigning roles on user sign-in
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_program text;
  v_student_id text;
begin
  -- 1. Restrict sign-in to IITM BS student accounts and society handles
  if not (
    new.email like '%@study.iitm.ac.in'
    or new.email like '%@ds.study.iitm.ac.in'
    or new.email like '%@es.study.iitm.ac.in'
    or new.email like '%@mg.study.iitm.ac.in'
  ) then
    raise exception 'Access restricted: Please sign in with your official IITM BS student account (@*.study.iitm.ac.in)';
  end if;

  -- 2. Detect Program based on department email subdomain
  if new.email like '%@ds.study.iitm.ac.in' then
    v_program := 'Data Science & Applications';
  elsif new.email like '%@es.study.iitm.ac.in' then
    v_program := 'Electronic Systems';
  elsif new.email like '%@mg.study.iitm.ac.in' then
    v_program := 'Management';
  else
    v_program := coalesce(new.raw_user_meta_data->>'program', 'Data Science & Applications');
  end if;

  -- 3. Student ID: In IITM BS, the email prefix is the student roll number (e.g. 25f2000634)
  v_student_id := coalesce(new.raw_user_meta_data->>'student_id', split_part(new.email, '@', 1));

  -- 4. Create or update profile
  insert into public.profiles (id, full_name, student_id, email, level, program)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
    v_student_id,
    new.email,
    coalesce(new.raw_user_meta_data->>'level', 'Foundation'),
    v_program
  )
  on conflict (id) do update set
    email = excluded.email,
    program = case when profiles.program is null then excluded.program else profiles.program end;

  -- 5. Automatically assign 'owner' (full admin) role to society leadership
  if lower(new.email) in ('25f2000634@ds.study.iitm.ac.in', 'finance.society@study.iitm.ac.in') then
    insert into public.staff_roles (user_id, role)
    values (new.id, 'owner')
    on conflict (user_id) do update set role = 'owner';
  end if;

  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Promote any existing accounts for these two admins immediately (if they already signed in)
insert into public.staff_roles (user_id, role)
select id, 'owner' from auth.users
where lower(email) in ('25f2000634@ds.study.iitm.ac.in', 'finance.society@study.iitm.ac.in')
on conflict (user_id) do update set role = 'owner';

