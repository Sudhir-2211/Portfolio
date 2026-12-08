begin;

create table public.enquiry_administrators (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(client_name) between 2 and 100),
  email text not null check (char_length(email) between 3 and 254),
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  company text check (char_length(company) <= 120),
  project_type text not null check (char_length(project_type) between 1 and 80),
  budget text check (char_length(budget) <= 80),
  project_description text not null check (char_length(project_description) between 20 and 2500),
  consent boolean not null check (consent),
  submitted_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','contacted','ongoing','converted','closed')),
  internal_notes text not null default '' check (char_length(internal_notes) <= 5000)
);

create table public.enquiry_rate_limits (
  rate_key text not null check (char_length(rate_key) = 64),
  bucket bigint not null,
  attempts smallint not null check (attempts between 1 and 5),
  primary key (rate_key, bucket)
);
create index enquiry_rate_limits_bucket_idx on public.enquiry_rate_limits (bucket);
create index enquiries_submitted_idx on public.enquiries (submitted_at desc, id desc);
create index enquiries_status_submitted_idx on public.enquiries (status, submitted_at desc, id desc);

alter table public.enquiry_administrators enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_rate_limits enable row level security;

revoke all on public.enquiry_administrators, public.enquiries, public.enquiry_rate_limits
  from public, anon, authenticated, service_role;
grant select on public.enquiry_administrators to authenticated;
grant select, delete on public.enquiries to authenticated;
grant update (status, internal_notes) on public.enquiries to authenticated;
grant select, insert on public.enquiries to service_role;
grant select, insert, update, delete on public.enquiry_rate_limits to service_role;

create policy enquiry_administrators_read_self on public.enquiry_administrators
  for select to authenticated
  using (user_id = (select auth.uid()) and lower((select auth.jwt()) ->> 'email') = 'sudhirkumarjpml@gmail.com');

create policy enquiries_read_by_admin on public.enquiries
  for select to authenticated
  using (exists (select 1 from public.enquiry_administrators as a where a.user_id = (select auth.uid())));

create policy enquiries_update_by_admin on public.enquiries
  for update to authenticated
  using (exists (select 1 from public.enquiry_administrators as a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.enquiry_administrators as a where a.user_id = (select auth.uid())));

create policy enquiries_delete_by_admin on public.enquiries
  for delete to authenticated
  using (exists (select 1 from public.enquiry_administrators as a where a.user_id = (select auth.uid())));

create function public.portfolio_enquiries_ready()
returns boolean language sql stable security invoker set search_path = '' as $$
  select has_table_privilege(current_user,'public.enquiries','INSERT')
     and has_table_privilege(current_user,'public.enquiry_rate_limits','INSERT')
     and to_regprocedure('public.submit_portfolio_enquiry(uuid,text,jsonb)') is not null;
$$;

create function public.submit_portfolio_enquiry(p_id uuid, p_rate_key text, p_details jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  current_bucket bigint := floor(extract(epoch from now()) / 600);
  accepted smallint;
  saved_id uuid;
  existing public.enquiries%rowtype;
begin
  -- Serialize retries for the same ID so a form submission is stored only once.
  perform pg_advisory_xact_lock(hashtextextended(p_id::text, 0));
  select * into existing from public.enquiries where id = p_id;
  if found then
    if existing.email = p_details ->> 'email'
       and existing.phone = p_details ->> 'phone'
       and existing.client_name = p_details ->> 'name'
       and existing.company is not distinct from nullif(p_details ->> 'company','')
       and existing.project_type = p_details ->> 'projectType'
       and existing.budget is not distinct from nullif(p_details ->> 'budget','')
       and existing.project_description = p_details ->> 'message' then
      return jsonb_build_object('id', p_id, 'created', false);
    end if;
    return jsonb_build_object('conflict', true);
  end if;

  delete from public.enquiry_rate_limits where bucket < current_bucket - 144;

  insert into public.enquiry_rate_limits as limits (rate_key, bucket, attempts)
    values (p_rate_key, current_bucket, 1)
    on conflict (rate_key, bucket) do update set attempts = limits.attempts + 1
      where limits.attempts < 5
    returning attempts into accepted;
  if not found then
    return jsonb_build_object('rate_limited', true);
  end if;

  insert into public.enquiries (id, client_name, email, phone, company, project_type, budget, project_description, consent)
    values (p_id, p_details ->> 'name', p_details ->> 'email', p_details ->> 'phone',
      nullif(p_details ->> 'company',''), p_details ->> 'projectType', nullif(p_details ->> 'budget',''),
      p_details ->> 'message', (p_details ->> 'consent')::boolean)
    returning id into saved_id;
  return jsonb_build_object('id', saved_id, 'created', true);
end;
$$;

create function public.list_portfolio_enquiries(p_query text, p_status text, p_offset integer)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with filtered as (
    select id, client_name, email, phone, company, project_type, submitted_at, status
    from public.enquiries
    where (p_status = '' or status = p_status)
      and (p_query = '' or strpos(lower(concat_ws(' ',client_name,email,phone,company,project_type,project_description)), lower(left(p_query,100))) > 0)
  )
  select jsonb_build_object(
    'counts', (select jsonb_build_object('total',count(*),'new',count(*) filter(where status='new'),
      'contacted',count(*) filter(where status='contacted'),'ongoing',count(*) filter(where status='ongoing'),
      'converted',count(*) filter(where status='converted'),'closed',count(*) filter(where status='closed')) from public.enquiries),
    'matched', (select count(*) from filtered),
    'items', coalesce((select jsonb_agg(row order by row.submitted_at desc,row.id desc)
      from (select * from filtered order by submitted_at desc,id desc limit 20 offset greatest(0,least(p_offset,1000000))) as row),'[]'::jsonb)
  );
$$;

revoke all on function public.portfolio_enquiries_ready(), public.submit_portfolio_enquiry(uuid,text,jsonb),
  public.list_portfolio_enquiries(text,text,integer) from public, anon, authenticated, service_role;
grant execute on function public.portfolio_enquiries_ready(), public.submit_portfolio_enquiry(uuid,text,jsonb) to service_role;
grant execute on function public.list_portfolio_enquiries(text,text,integer) to authenticated;

commit;

