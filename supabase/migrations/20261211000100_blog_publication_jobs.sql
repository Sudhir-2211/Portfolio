begin;

create table public.blog_publication_runs (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('daily','recovery','manual')),
  started_at timestamptz not null default statement_timestamp(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running','succeeded','failed')),
  published_count integer not null default 0,
  notice_count integer not null default 0,
  error text,
  incident_id uuid,
  alert_sent_at timestamptz
);

create index blog_publication_runs_recent_idx on public.blog_publication_runs (started_at desc);
create unique index blog_publication_one_running_idx on public.blog_publication_runs ((status)) where status = 'running';

create table public.blog_publication_notices (
  post_id uuid primary key references public.blog_posts(id) on delete cascade,
  created_at timestamptz not null default statement_timestamp(),
  first_attempt_at timestamptz,
  sent_at timestamptz,
  provider_id text,
  last_error text
);

alter table public.blog_publication_runs enable row level security;
alter table public.blog_publication_notices enable row level security;
revoke all on public.blog_publication_runs, public.blog_publication_notices from public, anon, authenticated, service_role;
grant select on public.blog_publication_runs, public.blog_publication_notices to authenticated;
create policy blog_runs_read_admin on public.blog_publication_runs for select to authenticated
  using (exists (select 1 from public.enquiry_administrators where user_id = (select auth.uid())));
create policy blog_notices_read_admin on public.blog_publication_notices for select to authenticated
  using (exists (select 1 from public.enquiry_administrators where user_id = (select auth.uid())));

create function public.begin_blog_publication(p_source text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  run uuid;
  promoted integer;
  pending jsonb;
begin
  perform pg_advisory_xact_lock(37119, 301);
  update public.blog_publication_runs set status = 'failed', finished_at = statement_timestamp(),
    error = 'Run expired before completion', incident_id = coalesce(incident_id, id)
    where status = 'running' and started_at < statement_timestamp() - interval '2 minutes';
  if exists (select 1 from public.blog_publication_runs where status = 'running') then
    return jsonb_build_object('busy', true);
  end if;

  insert into public.blog_publication_runs (source) values (p_source) returning id into run;
  with published as (
    update public.blog_posts set status = 'published', published_at = scheduled_at
    where status = 'scheduled' and scheduled_at <= statement_timestamp()
    returning id
  ), queued as (
    insert into public.blog_publication_notices (post_id) select id from published on conflict (post_id) do nothing
  ) select count(*)::integer into promoted from published;
  update public.blog_publication_runs set published_count = promoted where id = run;

  select coalesce(jsonb_agg(to_jsonb(item)), '[]'::jsonb) into pending from (
    select p.id, p.title, p.slug, p.published_at from public.blog_publication_notices n
    join public.blog_posts p on p.id = n.post_id
    where p.status = 'published' and n.sent_at is null
      and (n.first_attempt_at is null or n.first_attempt_at > statement_timestamp() - interval '23 hours')
    order by n.created_at, p.id limit 5
  ) item;
  return jsonb_build_object('run_id', run, 'published_count', promoted, 'pending', pending);
end $$;

create function public.record_blog_publication_notice(p_run uuid, p_post uuid, p_provider text, p_error text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.blog_publication_runs where id = p_run and status = 'running') then return false; end if;
  update public.blog_publication_notices set
    first_attempt_at = case when p_provider is null and p_error is not null then first_attempt_at else coalesce(first_attempt_at, statement_timestamp()) end,
    sent_at = case when p_provider is not null then statement_timestamp() else null end,
    provider_id = p_provider, last_error = left(p_error, 160)
    where post_id = p_post and sent_at is null;
  if not found then return false; end if;
  if p_provider is not null then update public.blog_publication_runs set notice_count = notice_count + 1 where id = p_run; end if;
  return true;
end $$;

create function public.finish_blog_publication(p_run uuid, p_error text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  incident uuid;
  alerted timestamptz;
begin
  perform pg_advisory_xact_lock(37119, 301);
  if not exists (select 1 from public.blog_publication_runs where id = p_run and status = 'running') then
    raise exception 'Publishing run is no longer active';
  end if;
  if p_error is not null then
    select r.incident_id into incident from public.blog_publication_runs r
      where r.id <> p_run and r.finished_at is not null order by r.started_at desc limit 1;
    incident := coalesce(incident, p_run);
  end if;
  update public.blog_publication_runs set status = case when p_error is null then 'succeeded' else 'failed' end,
    finished_at = statement_timestamp(), error = left(p_error, 350), incident_id = incident where id = p_run;
  select alert_sent_at into alerted from public.blog_publication_runs where id = incident;
  return case when alerted is null then incident end;
end $$;

create function public.record_blog_publication_alert(p_incident uuid) returns void
language sql security definer set search_path = '' as $$
  update public.blog_publication_runs set alert_sent_at = statement_timestamp()
    where id = p_incident and incident_id = p_incident and alert_sent_at is null;
$$;

revoke all on function public.begin_blog_publication(text), public.record_blog_publication_notice(uuid, uuid, text, text),
  public.finish_blog_publication(uuid, text), public.record_blog_publication_alert(uuid) from public, anon, authenticated, service_role;
grant execute on function public.begin_blog_publication(text), public.record_blog_publication_notice(uuid, uuid, text, text),
  public.finish_blog_publication(uuid, text), public.record_blog_publication_alert(uuid) to service_role;

notify pgrst, 'reload schema';
commit;
