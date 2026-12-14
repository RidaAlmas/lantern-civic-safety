-- Lantern v2: proper tables. Run once in Supabase > SQL Editor.
-- The server (using the secret key) is the only door to the data. Every table has row-level security ON
-- with no public policies, and only the server role gets access.

create table wards (
  id int generated always as identity primary key,
  name text not null unique
);

create table areas (
  id int generated always as identity primary key,
  name text not null unique,
  ward_id int not null references wards(id),
  lat double precision not null,
  lng double precision not null
);

-- who is a resident, ward officer or admin (rows are created when someone first signs in)
create table user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'resident' check (role in ('resident', 'ward_officer', 'admin')),
  ward_id int references wards(id)
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  area_id int not null references areas(id),
  created_at timestamptz not null default now(),
  status text not null default 'open' check (status in ('open', 'claimed_fixed', 'closed')),
  kind text check (kind in ('harassment', 'stalking', 'groping', 'transport', 'lighting', 'isolated', 'other')),
  role text not null default 'experienced' check (role in ('experienced', 'witnessed')),
  body text not null default '' check (char_length(body) <= 500),   -- private: never shown publicly
  anonymous boolean not null default true,
  reporter_id uuid references auth.users(id) on delete set null,
  gaps text[] not null,
  fix text not null,
  severity numeric(3, 2) not null check (severity between 0 and 1),
  urgency text not null check (urgency in ('low', 'medium', 'critical')),
  fix_claims int not null default 0,       -- how many times a fix has been claimed
  reopened_count int not null default 0,
  closed_at timestamptz,
  check (not anonymous or reporter_id is null)   -- the database itself guarantees anonymity
);
create index reports_status_idx on reports(status);
create index reports_area_idx on reports(area_id);

-- "I see this too": one per person per report (the primary key enforces it)
create table confirmations (
  report_id uuid not null references reports(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (report_id, user_id)
);

-- votes on whether a claimed fix really works: one per person per claim
create table fix_votes (
  report_id uuid not null references reports(id) on delete cascade,
  claim_no int not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  works boolean not null,
  created_at timestamptz not null default now(),
  primary key (report_id, claim_no, user_id)
);

-- only maintainers add rows here, after a visit
create table safe_spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null,
  area_id int not null references areas(id),
  lat double precision not null,
  lng double precision not null,
  hours text not null default '',
  women_friendly boolean not null default false,
  status text not null default 'listed' check (status in ('listed', 'verified'))
);

-- the public view: no private text, no reporter, no role, no kind
create view report_public as
select r.id, a.name as area, w.name as ward, r.created_at, r.status, r.gaps, r.fix, r.severity, r.urgency,
       r.reopened_count,
       1 + (select count(*) from confirmations c where c.report_id = r.id) as confirmations,
       (select count(*) from fix_votes v where v.report_id = r.id and v.claim_no = r.fix_claims and v.works) as yes_votes,
       (select count(*) from fix_votes v where v.report_id = r.id and v.claim_no = r.fix_claims and not v.works) as no_votes
from reports r
join areas a on a.id = r.area_id
join wards w on w.id = a.ward_id;

-- rules live in the database so two people acting at the same moment cannot break them
create or replace function confirm_report(p_report uuid, p_user uuid) returns boolean
language plpgsql as $$
begin
  insert into confirmations(report_id, user_id) values (p_report, p_user) on conflict do nothing;
  return found;   -- false if this person already confirmed
end $$;

create or replace function claim_fix(p_report uuid) returns boolean
language plpgsql as $$
begin
  update reports set status = 'claimed_fixed', fix_claims = fix_claims + 1 where id = p_report and status = 'open';
  return found;
end $$;

create or replace function cast_fix_vote(p_report uuid, p_user uuid, p_works boolean) returns text
language plpgsql as $$
declare r reports%rowtype; yes_n int; no_n int;
begin
  select * into r from reports where id = p_report for update;   -- lock the row while we count
  if not found then return 'not_found'; end if;
  if r.status <> 'claimed_fixed' then return 'not_claimed'; end if;
  insert into fix_votes(report_id, claim_no, user_id, works) values (p_report, r.fix_claims, p_user, p_works) on conflict do nothing;
  if not found then return 'already_voted'; end if;
  select count(*) filter (where works), count(*) filter (where not works) into yes_n, no_n
    from fix_votes where report_id = p_report and claim_no = r.fix_claims;
  if yes_n >= 3 and yes_n > no_n then
    update reports set status = 'closed', closed_at = now() where id = p_report; return 'closed';
  elsif no_n >= 2 then
    update reports set status = 'open', reopened_count = reopened_count + 1 where id = p_report; return 'reopened';
  end if;
  return 'counted';
end $$;

-- security: switch on row-level security, no public policies, server role only
alter table wards enable row level security;
alter table areas enable row level security;
alter table user_roles enable row level security;
alter table reports enable row level security;
alter table confirmations enable row level security;
alter table fix_votes enable row level security;
alter table safe_spaces enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on function confirm_report(uuid, uuid), claim_fix(uuid), cast_fix_vote(uuid, uuid, boolean) from public, anon, authenticated;

grant all on wards, areas, user_roles, reports, confirmations, fix_votes, safe_spaces to service_role;
grant select on report_public to service_role;
grant execute on function confirm_report(uuid, uuid), claim_fix(uuid), cast_fix_vote(uuid, uuid, boolean) to service_role;

-- sample data (placeholders: replace with real wards, areas and checked places)
insert into wards(name) values ('Ward A'), ('Ward B'), ('Ward C');
insert into areas(name, ward_id, lat, lng) values
  ('Market back lane', 1, 17.5376, 78.3846),
  ('Bus stop', 2, 17.5412, 78.388),
  ('College gate', 3, 17.5395, 78.382);
insert into reports(area_id, created_at, kind, role, body, gaps, fix, severity, urgency) values
  (1, now() - interval '12 days', 'lighting', 'witnessed', 'Sample: streetlight not working', '{lighting_gap}', 'install_streetlight', 0.55, 'medium'),
  (2, now() - interval '5 days', 'harassment', 'experienced', 'Sample: harassment near the bus stop', '{surveillance_gap}', 'deploy_patrol_cctv', 0.60, 'medium');
insert into safe_spaces(name, kind, area_id, lat, lng, hours, women_friendly, status) values
  ('Sample Pharmacy', 'Pharmacy', 1, 17.5379, 78.3849, 'Until 11 pm', false, 'listed'),
  ('Sample Cafe', 'Cafe', 3, 17.5397, 78.3823, 'Until 10 pm', true, 'listed');
