create table public.entries (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users not null,
  body text not null,
  mood int,
  created_at timestamptz default now()
);
-- RLS to be added later
