-- TK ISLAM BINA TAQWA: setup galeri online
-- Jalankan di Supabase Dashboard > SQL Editor setelah membuat akun admin.
-- GANTI UUID_ADMIN_SEKOLAH dengan UUID user admin dari Authentication > Users.

create extension if not exists pgcrypto;

create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('activity', 'moment')),
  caption text not null check (char_length(caption) between 1 and 100),
  event_date date,
  file_path text not null unique,
  created_at timestamptz not null default now()
);

alter table public.gallery_photos enable row level security;

drop policy if exists "Public can view gallery photos" on public.gallery_photos;
create policy "Public can view gallery photos"
on public.gallery_photos for select
to anon, authenticated
using (true);

drop policy if exists "Only school admin can add gallery photos" on public.gallery_photos;
create policy "Only school admin can add gallery photos"
on public.gallery_photos for insert
to authenticated
with check (auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid);

drop policy if exists "Only school admin can delete gallery photos" on public.gallery_photos;
create policy "Only school admin can delete gallery photos"
on public.gallery_photos for delete
to authenticated
using (auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid);

-- Buat bucket bernama school-gallery dengan Public bucket = ON.
-- Public hanya dapat membaca file; upload dan hapus dibatasi pada UUID admin.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('school-gallery', 'school-gallery', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view school gallery files" on storage.objects;
create policy "Public can view school gallery files"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'school-gallery');

drop policy if exists "Only school admin can upload gallery files" on storage.objects;
create policy "Only school admin can upload gallery files"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'school-gallery'
  and auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid
);

drop policy if exists "Only school admin can delete gallery files" on storage.objects;
create policy "Only school admin can delete gallery files"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'school-gallery'
  and auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid
);


-- STRUKTUR ORGANISASI SEKOLAH
-- Satu data aktif untuk setiap posisi; admin dapat menambah, mengganti, dan menghapus.
create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  role_key text not null unique check (role_key in ('chair','principal','treasurer','secretary','teacher1','teacher2')),
  role_title text not null,
  full_name text not null check (char_length(full_name) between 1 and 100),
  file_path text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.organization_members enable row level security;

drop policy if exists "Public can view school organization" on public.organization_members;
create policy "Public can view school organization"
on public.organization_members for select
to anon, authenticated
using (true);

drop policy if exists "Only school admin can add organization" on public.organization_members;
create policy "Only school admin can add organization"
on public.organization_members for insert
to authenticated
with check (auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid);

drop policy if exists "Only school admin can delete organization" on public.organization_members;
create policy "Only school admin can delete organization"
on public.organization_members for delete
to authenticated
using (auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid);


-- Izinkan admin memperbarui data jabatan yang sudah ada (dibutuhkan oleh upsert di admin.js).
drop policy if exists "Only school admin can update organization" on public.organization_members;
create policy "Only school admin can update organization"
on public.organization_members for update
to authenticated
using (auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid)
with check (auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid);
