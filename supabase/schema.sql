create extension if not exists pgcrypto;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_number text not null unique,
  form_type text not null check (form_type in ('customer', 'associate')),
  form_data jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists bookings_created_at_idx on public.bookings (created_at desc);
create index if not exists bookings_form_type_idx on public.bookings (form_type);

alter table public.bookings enable row level security;
revoke all privileges on table public.bookings from anon, authenticated;
grant insert on public.bookings to anon, authenticated;

drop policy if exists "Allow booking submissions" on public.bookings;
create policy "Allow booking submissions"
  on public.bookings
  for insert
  to anon, authenticated
  with check (
    form_type in ('customer', 'associate')
    and jsonb_typeof(form_data) = 'object'
  );

-- Public visitors can submit forms, but cannot select or change stored bookings.
notify pgrst, 'reload schema';
