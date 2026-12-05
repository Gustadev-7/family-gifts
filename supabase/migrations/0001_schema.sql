-- Amigo Secreto de Natal · schema Supabase (Postgres)

create table evento (
  id            uuid primary key default gen_random_uuid(),
  nome          varchar(80)  not null,
  tipo_troca    text         not null default 'chocolate'
                check (tipo_troca in ('chocolate','presente','ambos')),
  valor_maximo  numeric(10,2) not null check (valor_maximo >= 0),
  data_sorteio  date,
  data_troca    timestamptz  not null,
  sorteado_em   timestamptz,
  criado_em     timestamptz  not null default now()
);

create table participante (
  id                uuid primary key default gen_random_uuid(),
  evento_id         uuid not null references evento(id) on delete cascade,
  nome              varchar(60) not null,
  nome_normalizado  varchar(60) not null,
  whatsapp          varchar(15) check (whatsapp ~ '^[0-9]{10,13}$'),
  codigo_hmac       char(64)    not null unique,
  codigo_enviado    boolean     not null default false,
  organizador       boolean     not null default false,
  visto_em          timestamptz,
  ultimo_acesso_em  timestamptz,
  ultimo_aparelho   varchar(80),
  criado_em         timestamptz not null default now(),
  unique (evento_id, nome_normalizado)
);
-- no máximo um organizador por evento
create unique index participante_um_organizador on participante (evento_id) where organizador;

create table preferencia (
  participante_id  uuid primary key references participante(id) on delete cascade,
  gosta_chocolate  text not null default 'sim' check (gosta_chocolate in ('sim','pouco','nao')),
  alternativa      varchar(500),
  tipos            text[] not null default '{}',
  marcas           text[] not null default '{}',
  favorito         varchar(200),
  nao_quer         text[] not null default '{}',
  alergias         text[] not null default '{}',
  desejos          jsonb  not null default '[]'
                   check (jsonb_typeof(desejos) = 'array' and jsonb_array_length(desejos) <= 5),
  tam_camisa       varchar(5),
  tam_calca        varchar(5),
  tam_calcado      varchar(5),
  dica             varchar(500),
  atualizado_em    timestamptz not null default now(),
  check (not (tipos && nao_quer))  -- um tipo não pode estar em "gosta" e "não quer" ao mesmo tempo
);

create table restricao (
  id              uuid primary key default gen_random_uuid(),
  evento_id       uuid not null references evento(id) on delete cascade,
  participante_a  uuid not null references participante(id) on delete cascade,
  participante_b  uuid not null references participante(id) on delete cascade,
  check (participante_a < participante_b),
  unique (evento_id, participante_a, participante_b)
);

create table sorteio_par (
  evento_id    uuid not null references evento(id) on delete cascade,
  quem_da      uuid not null references participante(id) on delete cascade,
  quem_recebe  uuid not null references participante(id) on delete cascade,
  primary key (evento_id, quem_da),
  unique (evento_id, quem_recebe),
  check (quem_da <> quem_recebe)
);

create table sessao (
  token_hash       char(64) primary key,
  participante_id  uuid not null references participante(id) on delete cascade,
  criado_em        timestamptz not null default now(),
  expira_em        timestamptz not null,
  user_agent       varchar(200)
);
create index sessao_participante_idx on sessao (participante_id);

create table tentativa_login (
  id       bigint generated always as identity primary key,
  ip_hash  char(64)    not null,
  sucesso  boolean     not null,
  quando   timestamptz not null default now()
);
create index tentativa_login_ip_idx on tentativa_login (ip_hash, quando);

-- Segurança: RLS ligado e nenhuma policy.
-- A API automática do Supabase (chaves anon/authenticated) não enxerga nada;
-- só o servidor, conectado como dono das tabelas, lê e escreve.
alter table evento          enable row level security;
alter table participante    enable row level security;
alter table preferencia     enable row level security;
alter table restricao       enable row level security;
alter table sorteio_par     enable row level security;
alter table sessao          enable row level security;
alter table tentativa_login enable row level security;

revoke all on all tables in schema public from anon, authenticated;
