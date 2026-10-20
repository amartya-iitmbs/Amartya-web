-- 0002_admin.sql — policies the owner admin screens need
-- Safe to re-run.

-- Every signed-in user may read their OWN staff role, so the app can tell
-- editors and mentors apart. (Owners could already read the whole table.)
drop policy if exists "read own role" on public.staff_roles;
create policy "read own role" on public.staff_roles
  for select to authenticated using (user_id = auth.uid());

-- Sessions belong to a cohort; editors create the default cohort on demand.
drop policy if exists "editors write cohorts" on public.cohorts;
create policy "editors write cohorts" on public.cohorts
  for all using (public.is_staff('editor')) with check (public.is_staff('editor'));

-- Staff write audit rows as themselves. Only owners can read the log.
drop policy if exists "staff write audit" on public.audit_log;
create policy "staff write audit" on public.audit_log
  for insert to authenticated
  with check (public.is_staff('viewer') and actor = auth.uid());
