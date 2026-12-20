-- Rode no SQL Editor do Supabase (uma vez).

create table if not exists public.decks (
  id         uuid primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  constraint decks_data_is_object check (jsonb_typeof(data) = 'object'),
  constraint decks_data_size check (octet_length(data::text) <= 60000)
);

create table if not exists public.matchups (
  deck_id    uuid not null references public.decks(id) on delete cascade,
  opp_id     text not null,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (deck_id, opp_id),
  constraint matchups_opp_format check (opp_id ~ '^[A-Za-z0-9_-]{1,64}$'),
  constraint matchups_data_is_object check (jsonb_typeof(data) = 'object'),
  constraint matchups_data_size check (octet_length(data::text) <= 100000)
);

create index if not exists decks_user_idx on public.decks(user_id);
create index if not exists matchups_user_idx on public.matchups(user_id);

alter table public.decks enable row level security;
alter table public.matchups enable row level security;
alter table public.decks force row level security;
alter table public.matchups force row level security;

drop policy if exists decks_select on public.decks;
drop policy if exists decks_insert on public.decks;
drop policy if exists decks_update on public.decks;
drop policy if exists decks_delete on public.decks;
create policy decks_select on public.decks for select to authenticated using (user_id = (select auth.uid()));
create policy decks_insert on public.decks for insert to authenticated with check (user_id = (select auth.uid()));
create policy decks_update on public.decks for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy decks_delete on public.decks for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists matchups_select on public.matchups;
drop policy if exists matchups_insert on public.matchups;
drop policy if exists matchups_update on public.matchups;
drop policy if exists matchups_delete on public.matchups;
create policy matchups_select on public.matchups for select to authenticated using (user_id = (select auth.uid()));
create policy matchups_insert on public.matchups for insert to authenticated with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.decks d where d.id = deck_id and d.user_id = (select auth.uid()))
);
create policy matchups_update on public.matchups for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.decks d where d.id = deck_id and d.user_id = (select auth.uid()))
  );
create policy matchups_delete on public.matchups for delete to authenticated using (user_id = (select auth.uid()));

-- Nada para anon: sem policy = sem acesso. Revoga o grant padrao tambem.
revoke all on public.decks, public.matchups from anon;
grant select, insert, update, delete on public.decks, public.matchups to authenticated;

-- Cotas por usuario: quantidade de linhas e total de bytes (evita abuso de armazenamento).
create or replace function public.enforce_quota() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n int; bytes bigint; other_decks bigint; other_mu bigint;
begin
  if tg_table_name = 'decks' then
    select count(*) into n from public.decks where user_id = new.user_id and id <> new.id;
    if n >= 50 then raise exception 'deck quota exceeded'; end if;
    select coalesce(sum(octet_length(data::text)), 0) into other_decks
      from public.decks where user_id = new.user_id and id <> new.id;
    select coalesce(sum(octet_length(data::text)), 0) into other_mu
      from public.matchups where user_id = new.user_id;
  else
    select count(*) into n from public.matchups
      where user_id = new.user_id and not (deck_id = new.deck_id and opp_id = new.opp_id);
    if n >= 3000 then raise exception 'matchup quota exceeded'; end if;
    select coalesce(sum(octet_length(data::text)), 0) into other_decks
      from public.decks where user_id = new.user_id;
    select coalesce(sum(octet_length(data::text)), 0) into other_mu
      from public.matchups where user_id = new.user_id and not (deck_id = new.deck_id and opp_id = new.opp_id);
  end if;
  bytes := other_decks + other_mu + octet_length(new.data::text);
  if bytes > 5000000 then raise exception 'storage quota exceeded'; end if;
  return new;
end $$;
revoke all on function public.enforce_quota() from public, anon, authenticated;

drop trigger if exists decks_quota on public.decks;
create trigger decks_quota before insert or update on public.decks for each row execute function public.enforce_quota();
drop trigger if exists matchups_quota on public.matchups;
create trigger matchups_quota before insert or update on public.matchups for each row execute function public.enforce_quota();

-- Impede trocar o dono de uma linha e carimba updated_at no servidor.
create or replace function public.touch_row() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.user_id := old.user_id;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists decks_touch on public.decks;
create trigger decks_touch before update on public.decks for each row execute function public.touch_row();
drop trigger if exists matchups_touch on public.matchups;
create trigger matchups_touch before update on public.matchups for each row execute function public.touch_row();

-- Exclusao de conta (LGPD): apaga o usuario e, por cascade, tudo dele.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Keep-alive: o plano gratuito pausa o projeto sem atividade. O cron diario (api/keepalive.ts)
-- chama esta funcao, que so le o relogio do banco: nao toca em tabelas nem expoe dados.
create or replace function public.keepalive() returns timestamptz
language sql stable security invoker set search_path = '' as $$ select now() $$;
revoke all on function public.keepalive() from public;
grant execute on function public.keepalive() to anon, authenticated;
