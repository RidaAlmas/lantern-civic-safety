-- Lantern v2.1: review queue and rate limiting. Run once in Supabase > SQL Editor, after 001_schema.sql.

-- 1. Every report has a review status. Old reports stay visible ('approved').
alter table reports add column if not exists review_status text not null default 'approved'
  check (review_status in ('pending', 'approved', 'rejected'));
alter table reports add column if not exists reviewed_by uuid references auth.users(id) on delete set null;
alter table reports add column if not exists reviewed_at timestamptz;
create index if not exists reports_review_idx on reports(review_status);

-- 2. The public view now shows approved reports only.
create or replace view report_public as
select r.id, a.name as area, w.name as ward, r.created_at, r.status, r.gaps, r.fix, r.severity, r.urgency,
       r.reopened_count,
       1 + (select count(*) from confirmations c where c.report_id = r.id) as confirmations,
       (select count(*) from fix_votes v where v.report_id = r.id and v.claim_no = r.fix_claims and v.works) as yes_votes,
       (select count(*) from fix_votes v where v.report_id = r.id and v.claim_no = r.fix_claims and not v.works) as no_votes
from reports r
join areas a on a.id = r.area_id
join wards w on w.id = a.ward_id
where r.review_status = 'approved';

-- 3. Only an admin can approve or reject (the rule lives in the database).
create or replace function review_report(p_report uuid, p_user uuid, p_decision text) returns boolean
language plpgsql as $$
begin
  if not exists (select 1 from user_roles where user_id = p_user and role = 'admin') then
    raise exception 'not an admin';
  end if;
  if p_decision not in ('approved', 'rejected') then raise exception 'bad decision'; end if;
  update reports set review_status = p_decision, reviewed_by = p_user, reviewed_at = now() where id = p_report;
  return found;
end $$;

-- 4. Rate limiting: count recent events for a key, refuse when over the limit.
create table if not exists rate_events (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists rate_events_key_at on rate_events(key, at);

create or replace function rate_check(p_key text, p_limit int, p_window int) returns boolean
language plpgsql as $$
declare n int;
begin
  delete from rate_events where at < now() - interval '1 day';   -- housekeeping (fine at this scale)
  select count(*) into n from rate_events where key = p_key and at > now() - make_interval(secs => p_window);
  if n >= p_limit then return false; end if;
  insert into rate_events(key) values (p_key);
  return true;
end $$;

-- 5. Security: server role only (remember: new tables need an explicit grant).
alter table rate_events enable row level security;
revoke all on rate_events from anon, authenticated;
revoke all on function review_report(uuid, uuid, text), rate_check(text, int, int) from public, anon, authenticated;
grant all on rate_events to service_role;
grant select on report_public to service_role;
grant execute on function review_report(uuid, uuid, text), rate_check(text, int, int) to service_role;

-- 6. Make yourself an admin. Sign in to the app once first, then run this with your own email:
-- insert into user_roles(user_id, role) select id, 'admin' from auth.users where email = 'YOUR-EMAIL@gmail.com'
--   on conflict (user_id) do update set role = 'admin';
