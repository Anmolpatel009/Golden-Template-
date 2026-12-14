begin;

create table if not exists public.gt_storefront_config_drafts (
  id boolean primary key default true check (id = true),
  config jsonb not null,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.gt_storefront_config_published (
  id boolean primary key default true check (id = true),
  config jsonb not null,
  published_by uuid references auth.users(id) on delete set null,
  published_at timestamptz not null default now()
);

alter table public.gt_storefront_config_drafts enable row level security;
alter table public.gt_storefront_config_published enable row level security;

revoke all on public.gt_storefront_config_drafts from anon, authenticated;
revoke all on public.gt_storefront_config_published from anon, authenticated;

grant select, insert, update on public.gt_storefront_config_drafts to authenticated;
grant select on public.gt_storefront_config_published to anon, authenticated;
grant insert, update on public.gt_storefront_config_published to authenticated;

drop policy if exists gt_storefront_drafts_admin_select on public.gt_storefront_config_drafts;
create policy gt_storefront_drafts_admin_select
  on public.gt_storefront_config_drafts
  for select to authenticated
  using (public.is_admin());

drop policy if exists gt_storefront_drafts_admin_insert on public.gt_storefront_config_drafts;
create policy gt_storefront_drafts_admin_insert
  on public.gt_storefront_config_drafts
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists gt_storefront_drafts_admin_update on public.gt_storefront_config_drafts;
create policy gt_storefront_drafts_admin_update
  on public.gt_storefront_config_drafts
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists gt_storefront_published_public_select on public.gt_storefront_config_published;
create policy gt_storefront_published_public_select
  on public.gt_storefront_config_published
  for select to anon, authenticated
  using (id = true);

drop policy if exists gt_storefront_published_admin_write on public.gt_storefront_config_published;
create policy gt_storefront_published_admin_write
  on public.gt_storefront_config_published
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.gt_publish_storefront_config()
returns timestamptz
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_config jsonb;
  v_published_at timestamptz := now();
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Unauthorized: administrator access required.';
  end if;

  select config
    into v_config
  from public.gt_storefront_config_drafts
  where id = true;

  if v_config is null then
    raise exception 'No storefront draft exists. Save the configuration before publishing.';
  end if;

  insert into public.gt_storefront_config_published (
    id, config, published_by, published_at
  )
  values (
    true, v_config, auth.uid(), v_published_at
  )
  on conflict (id) do update
    set config = excluded.config,
        published_by = excluded.published_by,
        published_at = excluded.published_at;

  return v_published_at;
end;
$function$;

revoke all on function public.gt_publish_storefront_config() from public, anon;
grant execute on function public.gt_publish_storefront_config() to authenticated;

comment on table public.gt_storefront_config_drafts is
  'Golden Template storefront draft configuration. Admin-only; not served publicly.';
comment on table public.gt_storefront_config_published is
  'Golden Template published storefront configuration. Public read is restricted to the single published snapshot.';

commit;
