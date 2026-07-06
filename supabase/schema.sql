-- =========================================================
-- RotinaApp - Script de criação da tabela "tarefas"
-- Execute este script no SQL Editor do seu projeto Supabase
-- (Painel do Supabase > SQL Editor > New query)
-- =========================================================

-- Extensão necessária para gerar UUIDs automaticamente
create extension if not exists "pgcrypto";

create table if not exists public.tarefas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  titulo text not null,
  descricao text,
  prioridade text not null default 'media' check (prioridade in ('alta', 'media', 'baixa')),
  concluida boolean not null default false,
  latitude double precision,
  longitude double precision,
  nome_local text,
  created_at timestamptz not null default now()
);

-- Índice para acelerar consultas por usuário
create index if not exists idx_tarefas_user_id on public.tarefas (user_id);

-- =========================================================
-- Row Level Security (RLS): cada usuário só vê e altera
-- as próprias tarefas
-- =========================================================

alter table public.tarefas enable row level security;

drop policy if exists "Usuários podem ver as próprias tarefas" on public.tarefas;
create policy "Usuários podem ver as próprias tarefas"
  on public.tarefas
  for select
  using (auth.uid() = user_id);

drop policy if exists "Usuários podem inserir as próprias tarefas" on public.tarefas;
create policy "Usuários podem inserir as próprias tarefas"
  on public.tarefas
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Usuários podem atualizar as próprias tarefas" on public.tarefas;
create policy "Usuários podem atualizar as próprias tarefas"
  on public.tarefas
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Usuários podem excluir as próprias tarefas" on public.tarefas;
create policy "Usuários podem excluir as próprias tarefas"
  on public.tarefas
  for delete
  using (auth.uid() = user_id);
