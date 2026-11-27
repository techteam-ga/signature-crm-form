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
-- Submissions are inserted server-side with the service role key. Keep public
-- access disabled; never expose SUPABASE_SERVICE_ROLE_KEY to browser code.
