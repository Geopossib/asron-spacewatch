create table if not exists radar_items (
  id text primary key,
  published_at timestamptz not null,
  data jsonb not null
);
create index if not exists radar_items_published_idx on radar_items (published_at desc);
alter table radar_items enable row level security; -- the service key bypasses RLS; no public access
