-- Banco do serviço "Planejamento e materiais da disciplina" (projeto Supabase "Professor IA").
-- Pedidos de produção assistida, registro de uso da geração automática e bucket privado de documentos.
-- O acesso é só pelo servidor (chave secreta); RLS ligado e sem políticas públicas.

create table if not exists public.pedidos_planejamento (
  id uuid primary key,
  criado_em timestamptz not null default now(),
  nome text not null,
  email text not null,
  whatsapp text,
  instituicao text not null,
  idioma text not null default 'pt',
  modo text not null default 'assistida' check (modo in ('assistida', 'automatica')),
  contexto jsonb not null,
  horarios text not null,
  observacoes text,
  documentos jsonb not null default '[]'::jsonb,
  status text not null default 'novo' check (status in ('novo', 'em_producao', 'entregue', 'cancelado')),
  user_agent text
);
create index if not exists pedidos_planejamento_criado_em on public.pedidos_planejamento (criado_em desc);
alter table public.pedidos_planejamento enable row level security;

create table if not exists public.geracoes_planejamento (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  nome text not null,
  email text not null,
  instituicao text not null,
  idioma text not null default 'pt',
  etapa text not null check (etapa in ('plano', 'aula')),
  contexto jsonb not null,
  documentos jsonb,
  sucesso boolean not null,
  resultado jsonb
);
create index if not exists geracoes_planejamento_email_data on public.geracoes_planejamento (email, criado_em desc);
alter table public.geracoes_planejamento enable row level security;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('planejamento-documentos', 'planejamento-documentos', false, 4000000,
  array['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;
