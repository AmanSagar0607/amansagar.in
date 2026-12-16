-- Single owner connection. Never include credentials in public CMS snapshots.
create table public.spotify_connection (
  id integer primary key check (id = 1),
  credentials text not null,
  connected_at timestamptz not null default now()
);
alter table public.spotify_connection enable row level security;
revoke all on public.spotify_connection from public, anon, authenticated;
grant select, insert, update, delete on public.spotify_connection to service_role;
