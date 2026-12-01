-- ============================================================
-- Minhas Tarefas — estrutura do banco (Supabase / PostgreSQL)
-- Cole tudo no SQL Editor do Supabase e clique em "Run".
-- Pode rodar mais de uma vez sem problema.
-- ============================================================

create table if not exists public.tarefas (
  id          uuid        primary key default gen_random_uuid(),
  titulo      text        not null
              check (char_length(trim(titulo)) between 1 and 120),
  descricao   text
              check (descricao is null or char_length(descricao) <= 1000),
  concluida   boolean     not null default false,
  created_at  timestamptz not null default now()
);

-- Segurança: com RLS ligado e nenhuma política criada, a chave pública
-- (anon/publishable) não lê nem grava nada. Só o back-end, que usa a
-- chave secreta, consegue acessar a tabela.
alter table public.tarefas enable row level security;

-- Deixa rápida a listagem ordenada da mais nova para a mais antiga.
create index if not exists tarefas_created_at_idx
  on public.tarefas (created_at desc);
