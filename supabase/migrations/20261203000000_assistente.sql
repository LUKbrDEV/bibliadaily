-- Uso diário do assistente (limite por usuário/dia)
create table if not exists public.ia_uso (
  usuario text not null,
  dia date not null default current_date,
  qtd int not null default 0,
  primary key (usuario, dia)
);

-- Respostas denunciadas pelos usuários (exigência do Google Play para apps com IA)
create table if not exists public.ia_denuncias (
  id bigint generated always as identity primary key,
  usuario text,
  pergunta text,
  resposta text,
  motivo text,
  criado_em timestamptz not null default now()
);

-- RLS ligado e SEM políticas: só a Edge Function (service role) acessa
alter table public.ia_uso enable row level security;
alter table public.ia_denuncias enable row level security;

-- Consome 1 pergunta. Retorna quantas restam hoje, ou -1 se o limite acabou.
create or replace function public.ia_consumir(p_usuario text, p_limite int)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare v int;
begin
  insert into ia_uso (usuario, dia, qtd) values (p_usuario, current_date, 1)
  on conflict (usuario, dia) do update set qtd = ia_uso.qtd + 1
  returning qtd into v;

  if v > p_limite then
    update ia_uso set qtd = qtd - 1 where usuario = p_usuario and dia = current_date;
    return -1;
  end if;
  return p_limite - v;
end $$;

revoke all on function public.ia_consumir(text, int) from public, anon, authenticated;

-- Devolve 1 pergunta (usado quando a resposta da IA falha)
create or replace function public.ia_devolver(p_usuario text)
returns void
language sql
security definer
set search_path = public
as $$
  update ia_uso set qtd = greatest(qtd - 1, 0) where usuario = p_usuario and dia = current_date;
$$;

revoke all on function public.ia_devolver(text) from public, anon, authenticated;
