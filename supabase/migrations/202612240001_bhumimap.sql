begin;
create schema if not exists extensions;
create extension if not exists postgis with schema extensions;
create table public.bhumi_connections (
 region text not null check(region ~ '^[A-Z]{2}$'),
 service text not null check(service in ('Plot map','Land record','Certified copy','Mutation status','Loans','Past sales','Survey','Correction')),
 source_url text not null check(source_url like 'https://%'),
 permission_url text not null check(permission_url like 'https://%'),
 proof_url text not null check(proof_url like 'https://%'),
 matched boolean not null default false,
 verified_at timestamptz not null,
 enabled boolean not null default false,
 primary key(region,service),
 check(not enabled or matched)
);
alter table public.bhumi_connections enable row level security;
alter table public.bhumi_connections force row level security;
revoke all on public.bhumi_connections from public,anon,authenticated;
grant select,insert,update on public.bhumi_connections to service_role;
create view public.bhumi_current with (security_invoker=true) as
 select * from public.bhumi_connections where enabled and matched and verified_at > now()-interval '24 hours' and verified_at<=now();
revoke all on public.bhumi_current from public,anon,authenticated;
grant select on public.bhumi_current to service_role;
commit;
