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

-- Lembretes por notificação push (função supabase/functions/firmo-notify).
create extension if not exists pg_cron;
create extension if not exists pg_net;
create table public.firmo_push (
  endpoint text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  tz text not null default 'America/Sao_Paulo',
  criado_em timestamptz not null default now(),
  sent_day date,
  sent_slots int[] not null default '{}'
);
create index firmo_push_user on public.firmo_push (user_id);
alter table public.firmo_push enable row level security;
create policy firmo_push_select_own on public.firmo_push for select to authenticated using ((select auth.uid()) = user_id);
create policy firmo_push_insert_own on public.firmo_push for insert to authenticated with check ((select auth.uid()) = user_id);
create policy firmo_push_update_own on public.firmo_push for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy firmo_push_delete_own on public.firmo_push for delete to authenticated using ((select auth.uid()) = user_id);

-- Segredos do servidor: chaves VAPID (geradas pela função na 1ª execução) e token do agendador.
-- Sem políticas: só a função (service role) e o banco leem.
create table public.firmo_secrets (k text primary key, v text not null);
alter table public.firmo_secrets enable row level security;
revoke all on public.firmo_secrets from anon, authenticated;
insert into public.firmo_secrets (k, v) values ('cron', encode(extensions.gen_random_bytes(24), 'hex'));

-- Agendador: chama a função a cada hora; ela decide quem avisar (12h, 18h, 21h no fuso de cada aparelho).
select cron.schedule('firmo-lembretes', '0 * * * *', $job$
  select net.http_post(
    url := 'https://zskgxijbybkqmyjzgloa.supabase.co/functions/v1/firmo-notify',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select v from public.firmo_secrets where k='cron')),
    body := '{}'::jsonb, timeout_milliseconds := 30000)
$job$);
