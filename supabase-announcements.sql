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


-- Push subscriptions: browser endpoint and encryption keys.
-- The public site can register a subscription, but cannot read or enumerate devices.
create table if not exists public.school_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique check (endpoint like 'https://%'),
  p256dh text not null check (char_length(p256dh) between 20 and 200),
  auth text not null check (char_length(auth) between 10 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.school_push_subscriptions enable row level security;
revoke all on public.school_push_subscriptions from anon, authenticated;

create or replace function public.register_school_push_subscription(
  p_endpoint text,
  p_p256dh text,
  p_auth text
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_endpoint is null or p_endpoint not like 'https://%' or char_length(p_endpoint) > 2048 then
    raise exception 'Endpoint not valid';
  end if;
  -- Batasi endpoint hanya ke layanan Web Push resmi yang juga diizinkan Edge Function.
  if p_endpoint !~* '^https://(fcm\\.googleapis\\.com|updates\\.push\\.services\\.mozilla\\.com|web\\.push\\.apple\\.com|[a-z0-9.-]+\\.push\\.apple\\.com|[a-z0-9.-]+\\.notify\\.windows\\.com)/' then
    raise exception 'Push endpoint host is not allowed';
  end if;
  if p_p256dh is null or char_length(p_p256dh) not between 20 and 200 then
    raise exception 'Subscription key not valid';
  end if;
  if p_auth is null or char_length(p_auth) not between 10 and 100 then
    raise exception 'Subscription auth key not valid';
  end if;

  insert into public.school_push_subscriptions(endpoint, p256dh, auth, updated_at)
  values (p_endpoint, p_p256dh, p_auth, now())
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth, updated_at = now();
end;
$$;

revoke all on function public.register_school_push_subscription(text, text, text) from public;
grant execute on function public.register_school_push_subscription(text, text, text) to anon, authenticated;
