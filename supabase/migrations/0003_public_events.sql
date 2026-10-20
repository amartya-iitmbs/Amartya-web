-- 0003_public_events.sql — let the public site show owner-created events
-- Safe to re-run.
--
-- Events, their cohorts and sessions are "what's happening" information, so
-- anonymous visitors may read them. Everything about individual students
-- (profiles, enrollments, attendance) stays locked to the owner and the
-- member themselves.

drop policy if exists "public read events" on public.events;
create policy "public read events" on public.events
  for select to anon using (true);

drop policy if exists "public read cohorts" on public.cohorts;
create policy "public read cohorts" on public.cohorts
  for select to anon using (true);

drop policy if exists "public read sessions" on public.sessions;
create policy "public read sessions" on public.sessions
  for select to anon using (true);
