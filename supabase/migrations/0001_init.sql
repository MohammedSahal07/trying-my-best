-- Trying My Best: online storage for accounts that choose to sync.
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run. It is safe to run twice.

create sequence if not exists public.records_seq;

create table if not exists public.records (
  user_id    uuid   not null references auth.users (id) on delete cascade,
  id         text   not null check (char_length(id) between 1 and 200),
  kind       text   not null check (char_length(kind) between 1 and 40),
  -- null means the record was deleted; the row stays so that other devices learn about it
  data       jsonb  check (data is null or pg_column_size(data) < 65536),
  updated_at bigint not null,
  seq        bigint not null default nextval('public.records_seq'),
  primary key (user_id, id)
);

create index if not exists records_user_seq on public.records (user_id, seq);

-- Row level security: each person can only ever read their own rows.
alter table public.records enable row level security;

drop policy if exists "read own records" on public.records;
create policy "read own records" on public.records
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- Nobody writes to the table directly. All writes go through push_records below.
revoke all on public.records from anon, authenticated;
grant select on public.records to authenticated;

-- Saves a batch of records for the signed-in person. The most recent edit wins.
create or replace function public.push_records(items jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  saved integer;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) > 500 then
    raise exception 'Send between 0 and 500 records at a time' using errcode = '22023';
  end if;

  -- One upload at a time per person, so other devices always see changes in order.
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));

  insert into public.records as r (user_id, id, kind, data, updated_at)
  select distinct on (i->>'id')
         me,
         i->>'id',
         i->>'kind',
         case when jsonb_typeof(i->'data') = 'null' then null else i->'data' end,
         (i->>'updated_at')::bigint
  from jsonb_array_elements(items) as i
  order by i->>'id', (i->>'updated_at')::bigint desc
  on conflict (user_id, id) do update
    set kind = excluded.kind,
        data = excluded.data,
        updated_at = excluded.updated_at,
        seq = nextval('public.records_seq')
    where excluded.updated_at > r.updated_at;

  get diagnostics saved = row_count;
  return saved;
end;
$$;

revoke all on function public.push_records(jsonb) from public, anon;
grant execute on function public.push_records(jsonb) to authenticated;

-- Lets a person delete their own account. Their records go with it.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
