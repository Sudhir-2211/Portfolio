begin;

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 160),
  slug text not null unique check (char_length(slug) <= 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  excerpt text not null check (char_length(trim(excerpt)) between 1 and 360),
  content text not null check (char_length(trim(content)) between 1 and 45000),
  featured_image text not null check (featured_image ~ '^/images/[a-zA-Z0-9/_-]+\.(webp|jpg|jpeg|png|avif)$'),
  image_alt text not null check (char_length(trim(image_alt)) between 1 and 220),
  category text not null check (char_length(trim(category)) between 1 and 60),
  tags text[] not null default '{}' check (cardinality(tags) <= 20),
  author text not null check (char_length(trim(author)) between 1 and 100),
  primary_keyword text not null check (char_length(trim(primary_keyword)) between 1 and 140),
  secondary_keywords text[] not null default '{}' check (cardinality(secondary_keywords) <= 20),
  seo_title text not null check (char_length(trim(seo_title)) between 1 and 100),
  meta_description text not null check (char_length(trim(meta_description)) between 1 and 200),
  canonical_url text generated always as ('https://sudhirkumar.me/blog/' || slug) stored,
  project_slugs text[] not null default '{}' check (cardinality(project_slugs) <= 8),
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published', 'archived')),
  scheduled_at timestamptz,
  published_at timestamptz,
  publication_at timestamptz generated always as (
    case status when 'scheduled' then scheduled_at when 'published' then published_at end
  ) stored,
  featured boolean not null default false,
  campaign_day integer unique check (campaign_day between 1 and 30),
  search_document tsvector generated always as (
    to_tsvector('simple', title || ' ' || excerpt || ' ' || category || ' ' || primary_keyword)
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'scheduled' or scheduled_at is not null),
  check (status <> 'published' or published_at is not null)
);

create index blog_posts_publication_idx on public.blog_posts (publication_at desc, slug) where publication_at is not null;
create index blog_posts_category_publication_idx on public.blog_posts (category, publication_at desc, slug);
create index blog_posts_search_idx on public.blog_posts using gin (search_document);

create function public.blog_is_public(publication_at timestamptz) returns boolean
language sql stable strict set search_path = ''
as $$ select publication_at <= statement_timestamp() $$;

create function public.blog_touch_post() returns trigger
language plpgsql set search_path = ''
as $$ begin
  new.updated_at := statement_timestamp();
  return new;
end $$;

create trigger blog_post_updated before update on public.blog_posts
for each row execute function public.blog_touch_post();

alter table public.blog_posts enable row level security;
revoke all on public.blog_posts from public, anon, authenticated, service_role;
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;

revoke all on function public.blog_is_public(timestamptz), public.blog_touch_post() from public, anon, authenticated, service_role;
grant execute on function public.blog_is_public(timestamptz) to anon, authenticated;

create policy blog_read_public on public.blog_posts for select to anon, authenticated
  using (publication_at is not null and public.blog_is_public(publication_at));

create policy blog_manage_admin on public.blog_posts for all to authenticated
  using (exists (select 1 from public.enquiry_administrators where user_id = (select auth.uid())))
  with check (exists (select 1 from public.enquiry_administrators where user_id = (select auth.uid())));

create view public.public_blog_posts with (security_invoker = true) as
select id, title, slug, excerpt, content, featured_image, image_alt, category, tags, author,
  seo_title, meta_description, canonical_url, project_slugs, publication_at, featured, updated_at,
  search_document, greatest(1, ceil(cardinality(regexp_split_to_array(trim(content), '\s+')) / 220.0))::integer as reading_minutes
from public.blog_posts
where publication_at is not null and public.blog_is_public(publication_at);

revoke all on public.public_blog_posts from public, anon, authenticated, service_role;
grant select on public.public_blog_posts to anon, authenticated;

create function public.blog_public_categories() returns table (category text)
language sql stable set search_path = ''
as $$ select distinct p.category from public.public_blog_posts p order by p.category $$;

revoke all on function public.blog_public_categories() from public, anon, authenticated, service_role;
grant execute on function public.blog_public_categories() to anon, authenticated;

create table public.blog_campaign_activation (
  campaign text primary key check (campaign = 'chennai-30-day'),
  deployed_at timestamptz not null,
  first_publication_at timestamptz not null
);
alter table public.blog_campaign_activation enable row level security;
revoke all on public.blog_campaign_activation from public, anon, authenticated, service_role;

create function public.install_blog_calendar(p_deployed_at timestamptz, p_posts jsonb) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  first_day date := (p_deployed_at at time zone 'Asia/Kolkata')::date + 1;
  first_at timestamptz := (first_day + time '09:00') at time zone 'Asia/Kolkata';
  already_installed boolean;
begin
  lock table public.blog_campaign_activation in exclusive mode;
  select a.first_publication_at into first_at from public.blog_campaign_activation a where a.campaign = 'chennai-30-day';
  already_installed := found;
  if not already_installed then
    first_at := (first_day + time '09:00') at time zone 'Asia/Kolkata';
    if p_deployed_at is null or p_deployed_at > statement_timestamp() or first_at <= statement_timestamp() then
      raise exception 'Supply the verified production deployment timestamp and run before the first 09:00 IST slot';
    end if;
    if jsonb_typeof(p_posts) is distinct from 'array' or jsonb_array_length(p_posts) <> 30 then
      raise exception 'The editorial calendar must contain 30 posts';
    end if;

    insert into public.blog_campaign_activation values ('chennai-30-day', p_deployed_at, first_at);
    insert into public.blog_posts (title, slug, excerpt, content, featured_image, image_alt, category, tags,
      author, primary_keyword, secondary_keywords, seo_title, meta_description, project_slugs,
      status, scheduled_at, featured, campaign_day)
    select p.title, p.slug, p.excerpt, p.content, p.featured_image, p.image_alt, p.category, p.tags,
      p.author, p.primary_keyword, p.secondary_keywords, p.seo_title, p.meta_description, p.project_slugs,
      'scheduled', (first_day + (entry.day::integer - 1) + time '09:00') at time zone 'Asia/Kolkata',
      entry.day = 1, entry.day
    from jsonb_array_elements(p_posts) with ordinality entry(post, day)
    cross join lateral jsonb_populate_record(null::public.blog_posts, entry.post) p;
  end if;

  return jsonb_build_object('installed', not already_installed, 'first_publication_at', first_at,
    'last_publication_at', ((first_at at time zone 'Asia/Kolkata') + interval '29 days') at time zone 'Asia/Kolkata',
    'current_campaign_posts', (select count(*) from public.blog_posts where campaign_day is not null));
end $$;

revoke all on function public.install_blog_calendar(timestamptz, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.install_blog_calendar(timestamptz, jsonb) to service_role;

notify pgrst, 'reload schema';
commit;
