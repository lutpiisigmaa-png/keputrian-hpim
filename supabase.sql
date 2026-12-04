-- Jalankan sekali di SQL Editor proyek Supabase baru. Tambahkan admin melalui SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade);
create table if not exists public.content (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('member','nisa','speaker','topic','event','gallery','group','winner','book')),
  title text not null, subtitle text, description text, story text, message text, category text, link text, image_url text,
  parent_id uuid references public.content(id) on delete cascade,
  sort_order integer not null default 0, published boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists content_public_order on public.content (published, type, sort_order);
alter table public.admin_users enable row level security;
alter table public.content enable row level security;
grant usage on schema public to anon, authenticated;
grant select on public.content to anon;
grant select, insert, update, delete on public.content to authenticated;
grant select on public.admin_users to authenticated;
create policy "Admin can see own membership" on public.admin_users for select to authenticated using (user_id = auth.uid());
create policy "Visitors can read published content" on public.content for select to anon, authenticated using (published);
create policy "Admins can manage content" on public.content for all to authenticated using (exists (select 1 from public.admin_users where user_id = auth.uid())) with check (exists (select 1 from public.admin_users where user_id = auth.uid()));
insert into storage.buckets (id, name, public) values ('content-images', 'content-images', true) on conflict (id) do nothing;
create policy "Public can view content photos" on storage.objects for select to anon, authenticated using (bucket_id = 'content-images');
create policy "Admins can upload content photos" on storage.objects for insert to authenticated with check (bucket_id = 'content-images' and exists (select 1 from public.admin_users where user_id = auth.uid()));
create policy "Admins can update content photos" on storage.objects for update to authenticated using (bucket_id = 'content-images' and exists (select 1 from public.admin_users where user_id = auth.uid())) with check (bucket_id = 'content-images' and exists (select 1 from public.admin_users where user_id = auth.uid()));
create policy "Admins can delete content photos" on storage.objects for delete to authenticated using (bucket_id = 'content-images' and exists (select 1 from public.admin_users where user_id = auth.uid()));
-- Setelah membuat pengguna di Authentication > Users, jalankan perintah berikut
-- dengan UUID pengguna yang benar (bukan email):
-- insert into public.admin_users (user_id) values ('UUID-PENGGUNA-ADMIN');
