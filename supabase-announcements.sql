-- TK ISLAM BINA TAQWA — pusat pengumuman
-- Jalankan sekali di Supabase Dashboard > SQL Editor.
-- Hak pengelolaan hanya untuk UUID admin sekolah yang sudah digunakan pada setup galeri.

create table if not exists public.school_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 5000),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  published_at timestamptz
);

alter table public.school_announcements enable row level security;

grant select on public.school_announcements to anon, authenticated;
grant insert, update, delete on public.school_announcements to authenticated;

drop policy if exists "Public can view published school announcements" on public.school_announcements;
create policy "Public can view published school announcements"
on public.school_announcements for select
to anon, authenticated
using (
  is_published = true
  or auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid
);

drop policy if exists "Only school admin can create announcements" on public.school_announcements;
create policy "Only school admin can create announcements"
on public.school_announcements for insert
to authenticated
with check (auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid);

drop policy if exists "Only school admin can update announcements" on public.school_announcements;
create policy "Only school admin can update announcements"
on public.school_announcements for update
to authenticated
using (auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid)
with check (auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid);

drop policy if exists "Only school admin can delete announcements" on public.school_announcements;
create policy "Only school admin can delete announcements"
on public.school_announcements for delete
to authenticated
using (auth.uid() = 'a2530714-d232-47b5-9f1e-276018f12953'::uuid);
