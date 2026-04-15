create table birthdays (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  birthday date not null,
  relationship text not null,
  created_at timestamptz default now()
);
