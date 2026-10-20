# Dashboard backend & security

How to take the dashboard from its current frontend-only state to a real,
secure backend. Written to be followed in order.

**Current state:** the dashboard UI is complete and runs in *preview mode* — no
identity provider, no database. Sign-in reuses the member's own join-form
details from `localStorage` and sends nothing anywhere. Everything below
replaces that.

**Companion docs:** `auth-and-security.md` is authoritative on roles, keys and
policy intent. This file is the implementation path.

---

## 1. Create the Supabase projects

Two projects, same migrations: `amartya-dev` (build and test here) and
`amartya-prod` (real student data, created just before you open enrolment).

1. supabase.com → New project. Region: **Mumbai (ap-south-1)** — closest to your
   students, lowest latency.
2. Save the connection details. You need two values in the frontend:
   - `VITE_SUPABASE_URL` — `https://<ref>.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` — the `sb_publishable_…` key
3. The `sb_secret_…` key **never** goes in the frontend, the repo, or a
   screenshot. It belongs only in Edge Function secrets and CI.

> Free projects pause after ~1 week idle. Keep `prod` awake (or on Pro) during
> any enrolment window, or logins will fail when students try to join.

---

## 2. Turn on Google sign-in

**In Google Cloud Console**

1. APIs & Services → OAuth consent screen. External. Add the app name, support
   email, and your domain.
2. Credentials → Create credentials → **OAuth client ID** → Web application.
3. Authorised redirect URI — exactly this, nothing else:
   ```
   https://<your-project-ref>.supabase.co/auth/v1/callback
   ```
4. Copy the **Client ID** and **Client secret**.

**In Supabase**

1. Authentication → Providers → Google → enable, paste the ID and secret.
2. Authentication → URL Configuration:
   - Site URL: `https://amartya.iitmbs.org`
   - Additional redirect URLs: `http://localhost:5173/dashboard`,
     `https://<your-pages-preview>.pages.dev/dashboard`

**In the app**

Install the client and swap the stub:

```bash
npm install @supabase/supabase-js
```

`src/lib/auth.tsx` already has the call commented in at the right spot. Replace
the preview branch of `signInWithGoogle` with:

```ts
const { supabase } = await import('@/lib/supabase');
await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: `${window.location.origin}/dashboard` },
});
```

and replace the `useEffect` that reads `localStorage` with a real session
listener:

```ts
useEffect(() => {
  let active = true;
  supabase.auth.getSession().then(({ data }) => {
    if (active) { setUser(mapUser(data.session)); setLoading(false); }
  });
  const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
    setUser(mapUser(session));
  });
  return () => { active = false; sub.subscription.unsubscribe(); };
}, []);
```

Setting `VITE_SUPABASE_URL` automatically flips `previewMode` to `false`, which
removes the preview notice on the sign-in screen.

**Restrict sign-up to IITM students.** Google will happily authenticate any
Gmail account. Enforce the domain server-side (§4, `handle_new_user`) — never
only in the browser.

---

## 3. The schema

Run as a migration (`supabase/migrations/0001_init.sql`).

```sql
-- Who the signed-in person is. One row per auth user.
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  student_id  text unique not null,
  email       text unique not null,
  level       text not null check (level in ('Foundation','Diploma','BSc Degree','BS Degree')),
  program     text not null check (program in ('Data Science & Applications','Electronic Systems','Management','Aerospace')),
  consent_at  timestamptz not null default now(),
  created_at  timestamptz not null default now()
);

-- Staff. Absence of a row means "participant"; never store roles in user_metadata.
create table public.staff_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role    text not null check (role in ('owner','editor','mentor','viewer')),
  created_at timestamptz not null default now()
);

create table public.events (
  id         uuid primary key default gen_random_uuid(),
  slug       text unique not null,
  title      text not null,
  kind       text not null,
  summary    text,
  starts_on  date not null,
  ends_on    date,
  mode       text not null default 'online'
);

create table public.cohorts (
  id        uuid primary key default gen_random_uuid(),
  event_id  uuid not null references public.events(id) on delete cascade,
  name      text not null,
  capacity  int,
  is_open   boolean not null default false
);

create table public.sessions (
  id          uuid primary key default gen_random_uuid(),
  cohort_id   uuid not null references public.cohorts(id) on delete cascade,
  title       text not null,
  summary     text,
  starts_at   timestamptz not null,
  duration_minutes int not null default 60,
  mode        text not null default 'online',
  join_url    text,
  recap_url   text,
  speaker     text
);

create table public.enrollments (
  id         uuid primary key default gen_random_uuid(),
  cohort_id  uuid not null references public.cohorts(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  status     text not null default 'registered'
             check (status in ('registered','waitlist','withdrawn','completed')),
  created_at timestamptz not null default now(),
  unique (cohort_id, user_id)
);

create table public.attendance (
  session_id uuid not null references public.sessions(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  present    boolean not null default false,
  marked_by  uuid references auth.users(id),
  marked_at  timestamptz not null default now(),
  primary key (session_id, user_id)
);

create table public.audit_log (
  id        bigserial primary key,
  actor     uuid references auth.users(id),
  action    text not null,
  entity    text not null,
  entity_id text,
  at        timestamptz not null default now(),
  meta      jsonb
);

create index on public.enrollments (user_id);
create index on public.sessions (cohort_id, starts_at);
create index on public.attendance (user_id);
```

---

## 3a. The owner admin area

Owners (and only owners) see an **Admin** section in the dashboard sidebar:

- **Manage content** — create, edit and delete events, bootcamps and sessions.
  Members see these immediately in their Overview, Sessions and Events tabs.
- **Members** — the people who have signed in, with search, level/programme
  filters and a CSV export (spreadsheet-formula–safe).
- **Access** — who holds which staff role (read-only; roles are granted in the
  database, never from the browser).
- **Activity** — the recent admin changes, from `audit_log`.

Two things make this work beyond `0001_init.sql`:

1. Run **`supabase/migrations/0002_admin.sql`** as well. It lets a signed-in user
   read their *own* `staff_roles` row (so the app can tell an owner apart), lets
   editors manage cohorts (sessions hang off a cohort), and lets staff write
   audit rows.
2. Owners are seeded in `0001_init.sql` by email
   (`25f2000634@ds.study.iitm.ac.in`, `finance.society@study.iitm.ac.in`). Edit
   that list to match your leadership before running it. The admin screens are a
   UI convenience; the real gate is the RLS below.

Without Supabase (local `npm run dev` with no `VITE_SUPABASE_URL`) the admin area
runs in preview mode: the dev session is treated as an owner and content is
saved to `localStorage` so the screens can be built and tried.

Run **`supabase/migrations/0003_public_events.sql`** too: it lets anonymous
visitors read `events`, `cohorts` and `sessions`, so owner-created events show on
the public `/events` page and the home page — not only in the signed-in
dashboard. Student data (`profiles`, `enrollments`, `attendance`) stays private.

## 4. Row-level security — the part that actually protects students

RLS is the security boundary. Hiding a route protects nothing; the
publishable key is public by design and anyone can call the API with it.

**Enable it everywhere, deny by default, then add narrow policies.**

```sql
alter table public.profiles    enable row level security;
alter table public.staff_roles enable row level security;
alter table public.events      enable row level security;
alter table public.cohorts     enable row level security;
alter table public.sessions    enable row level security;
alter table public.enrollments enable row level security;
alter table public.attendance  enable row level security;
alter table public.audit_log   enable row level security;
```

A table with RLS on and no policy is readable by nobody. That is the correct
starting point.

```sql
-- Helper: is the caller staff, and at what level?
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
```

```sql
-- A member reads and edits only their own profile.
create policy "own profile" on public.profiles
  for select using (id = auth.uid() or public.is_staff('viewer'));
create policy "update own profile" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- Events, cohorts and sessions are readable by any signed-in member.
create policy "members read events" on public.events
  for select to authenticated using (true);
create policy "members read cohorts" on public.cohorts
  for select to authenticated using (true);
create policy "members read sessions" on public.sessions
  for select to authenticated using (true);

-- Only editors change them.
create policy "editors write events" on public.events
  for all using (public.is_staff('editor')) with check (public.is_staff('editor'));
create policy "editors write sessions" on public.sessions
  for all using (public.is_staff('editor')) with check (public.is_staff('editor'));

-- A member sees their own enrolments; staff see all.
create policy "own enrollments" on public.enrollments
  for select using (user_id = auth.uid() or public.is_staff('viewer'));

-- Members enrol themselves, only into an open cohort, only as themselves.
create policy "self enrol" on public.enrollments
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.cohorts c where c.id = cohort_id and c.is_open)
  );

-- Attendance: read your own, only staff mark it.
create policy "own attendance" on public.attendance
  for select using (user_id = auth.uid() or public.is_staff('viewer'));
create policy "staff mark attendance" on public.attendance
  for all using (public.is_staff('mentor')) with check (public.is_staff('mentor'));

-- Roles and the audit log are owner-only.
create policy "owner reads roles" on public.staff_roles
  for select using (public.is_staff('owner'));
create policy "owner manages roles" on public.staff_roles
  for all using (public.is_staff('owner')) with check (public.is_staff('owner'));
create policy "owner reads audit" on public.audit_log
  for select using (public.is_staff('owner'));
```

**Create the profile on first sign-in, and enforce the email domain there:**

```sql
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email not like '%@study.iitm.ac.in' then
    raise exception 'Sign-up is limited to IITM student accounts';
  end if;
  insert into public.profiles (id, full_name, student_id, email, level, program)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    coalesce(new.raw_user_meta_data->>'student_id', new.id::text),
    new.email,
    coalesce(new.raw_user_meta_data->>'level', 'Foundation'),
    coalesce(new.raw_user_meta_data->>'program', 'Data Science & Applications')
  )
  on conflict (id) do nothing;
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

> Decide the domain rule before launch. If students sign up with personal
> Gmail, relax the check and verify the student ID another way instead — but
> make that a deliberate decision, not an accident.

### Test the policies, don't assume them
For each table, sign in as (a) nobody, (b) a participant, (c) another
participant, (d) each staff role, and confirm reads and writes that should fail
*do* fail. A policy you have not tried to break is not a policy.

---

## 5. Wire the join form

`src/lib/registration.ts` already posts to `VITE_REGISTRATION_ENDPOINT` when it
is set, and falls back to local storage when it is not. Two options:

- **Signed-in members** — drop the endpoint and write directly to `profiles`
  through the RLS policy above. Safest: no public write path at all.
- **Public (not signed in)** — you need a write path for anonymous visitors.
  Use an Edge Function (`supabase/functions/register/index.ts`) that validates
  the payload, verifies a **Cloudflare Turnstile** token, and inserts with the
  secret key. Never expose a table to anonymous inserts; you will get spam.

Then set `VITE_REGISTRATION_ENDPOINT` to the function URL. No frontend change
is needed beyond that.

---

## 6. Security checklist

Work through this before real student data exists.

- [ ] RLS enabled on **every** table in `public`; no table without a policy
- [ ] Policies tested per role, including the negative cases
- [ ] `sb_secret_…` is not in the repo, the bundle, logs, or CI output
- [ ] `.env*` git-ignored; only `.env.example` committed
- [ ] Staff accounts have **MFA** enabled
- [ ] Roles read from `staff_roles` only — never `user_metadata` (users can edit that)
- [ ] Turnstile on any public write path
- [ ] Only name, student ID, email, level and programme collected; no phone, DOB or address
- [ ] Consent timestamp stored; deletion-on-request path exists and has been tried once
- [ ] Audit rows written for every staff write and every CSV export
- [ ] Scheduled database backups turned on for `prod`
- [ ] Retention period agreed and written down (DPDP Act 2023 likely applies — confirm with the faculty advisor)
- [ ] Preview deployments point at `dev`; only production points at `prod`

---

## 7. Order of work

1. `dev` project, Google OAuth, swap `auth.tsx` → real sign-in works end to end
2. Migration + RLS, with the policy tests above
3. Replace `src/content/sessions.ts` and the events read with Supabase queries —
   the UI already renders whatever these return, including empty
4. Enrolment (`is_open` cohorts) and the Enroll button on event pages
5. Staff screens: attendance, CSV import/export, audit log
6. `prod` project, same migrations, backups, then open enrolment

The frontend contracts the backend must satisfy are `Session` in
`src/content/sessions.ts`, `AmartyaEvent` in `src/content/events.ts`, and
`StoredRegistration` in `src/lib/registration.ts`. Match those shapes and no UI
changes are required.
