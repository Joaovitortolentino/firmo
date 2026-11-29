-- Firmo: tabelas e regras de acesso no Supabase (projeto "Code Sprint Academy").
-- firmo_state já existia: uma linha por usuário com o estado do app.
-- Cada usuário só lê/grava a própria linha (políticas firmo_*_own).

-- Histórico diário: cópia do estado do começo de cada dia, últimos 30 dias.
create table public.firmo_history (
  user_id uuid not null references auth.users(id) on delete cascade,
  dia date not null,
  data jsonb not null,
  salvo_em timestamptz not null default now(),
  primary key (user_id, dia)
);
alter table public.firmo_history enable row level security;
create policy firmo_history_select_own on public.firmo_history
  for select to authenticated using ((select auth.uid()) = user_id);

create function public.firmo_snapshot() returns trigger
language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if not exists (select 1 from auth.users where id = old.user_id) then
    return null; -- conta sendo excluída: nada a guardar
  end if;
  insert into public.firmo_history (user_id, dia, data)
  values (old.user_id, d, old.data)
  on conflict (user_id, dia) do nothing;
  delete from public.firmo_history
  where user_id = old.user_id and dia < d - 30;
  return null;
end $$;
revoke execute on function public.firmo_snapshot() from public, anon, authenticated;

create trigger firmo_state_snapshot
  after update or delete on public.firmo_state
  for each row execute function public.firmo_snapshot();

-- Registro de ações: só cresce. O usuário lê e acrescenta os próprios eventos;
-- ninguém pelo app altera ou apaga.
create table public.firmo_events (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  ts timestamptz not null,
  recebido_em timestamptz not null default now(),
  tipo text not null check (char_length(tipo) between 1 and 40),
  dados jsonb not null default '{}' check (pg_column_size(dados) <= 16384)
);
create index firmo_events_user_ts on public.firmo_events (user_id, ts);
alter table public.firmo_events enable row level security;
create policy firmo_events_select_own on public.firmo_events
  for select to authenticated using ((select auth.uid()) = user_id);
create policy firmo_events_insert_own on public.firmo_events
  for insert to authenticated with check ((select auth.uid()) = user_id);
revoke update, delete, truncate on public.firmo_events from anon, authenticated;
