-- Jalankan sekali di SQL Editor proyek Supabase baru. Tambahkan admin melalui SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists public.content (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('member','nisa','speaker','topic','event','gallery','group','winner','book')),
  title text not null,
  subtitle text,
  description text,
  story text,
  message text,
  category text,
  link text,
  image_url text,
  parent_id uuid references public.content(id) on delete cascade,
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists content_public_order on public.content (published, type, sort_order);

-- Tabel pengaturan website (Logo, Identitas, dan Edit Layout)
create table if not exists public.site_settings (
  id text primary key default 'default',
  brand_name text not null default 'keputrian hpim.',
  brand_subtitle text not null default 'HIMPUNAN PELAJAR INDONESIA MESIR',
  logo_url text,
  logo_shape text not null default 'soft' check (logo_shape in ('soft','circle','none')),
  layout_config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id)
values ('default')
on conflict (id) do nothing;

alter table public.admin_users enable row level security;
alter table public.content enable row level security;
alter table public.site_settings enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.content to anon;
grant select, insert, update, delete on public.content to authenticated;
grant select on public.admin_users to authenticated;
grant select on public.site_settings to anon;
grant select, insert, update, delete on public.site_settings to authenticated;

drop policy if exists "Admin can see own membership" on public.admin_users;
create policy "Admin can see own membership"
  on public.admin_users for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "Visitors can read published content" on public.content;
create policy "Visitors can read published content"
  on public.content for select to anon, authenticated
  using (published);

drop policy if exists "Admins can manage content" on public.content;
create policy "Admins can manage content"
  on public.content for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Visitors can read site settings" on public.site_settings;
create policy "Visitors can read site settings"
  on public.site_settings for select to anon, authenticated
  using (true);

drop policy if exists "Admins can manage site settings" on public.site_settings;
create policy "Admins can manage site settings"
  on public.site_settings for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

insert into storage.buckets (id, name, public)
values ('content-images', 'content-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view content photos" on storage.objects;
create policy "Public can view content photos"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'content-images');

drop policy if exists "Admins can upload content photos" on storage.objects;
create policy "Admins can upload content photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'content-images' and exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can update content photos" on storage.objects;
create policy "Admins can update content photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'content-images' and exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (bucket_id = 'content-images' and exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can delete content photos" on storage.objects;
create policy "Admins can delete content photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'content-images' and exists (select 1 from public.admin_users where user_id = auth.uid()));

-- Setelah membuat pengguna di Authentication > Users, jalankan perintah berikut
-- dengan UUID pengguna yang benar (bukan email):
-- insert into public.admin_users (user_id) values ('UUID-PENGGUNA-ADMIN');
