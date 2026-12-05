# Amigo Secreto de Natal — Especificação

> Documento para aprovação da equipe antes do desenvolvimento.
> Protótipo navegável: [`docs/prototipo.html`](prototipo.html) (abra no navegador)
> Versão 1.5 · 05/12/2026 · banco trocado para **Supabase** (Postgres); revelação no telão; sem recados

---

## 1. Visão geral

Site para organizar o amigo secreto de Natal da família. Quem organiza cadastra os participantes e manda um código de acesso individual para cada um. Cada participante entra com o código, conta do que gosta (chocolates, alergias, lista de desejos) e, depois do sorteio, descobre quem tirou e vê as preferências dessa pessoa. No dia da troca, quem organiza revela quem tirou quem, um par de cada vez, numa tela própria para espelhar na TV.

### 1.1 Objetivos

- Ninguém erra o presente: as preferências de quem foi sorteado ficam na mão de quem vai comprar.
- Sorteio justo e sigiloso: nem quem organiza sabe o resultado.
- Zero atrito para entrar: sem cadastro, sem senha, sem email. Só um código de 6 dígitos.
- Funciona bem no celular, inclusive para quem tem pouca familiaridade com tecnologia.

### 1.2 Fora do escopo da v1

- Pagamentos, vaquinha ou compra pelo site.
- Vários grupos/famílias na mesma instalação (a modelagem já prevê, mas a interface da v1 trata um grupo por vez).
- App nativo (o site é responsivo e pode ser instalado como PWA na v2).
- Envio automático de mensagens: quem organiza manda os códigos manualmente (WhatsApp ou copiar/colar).

---

## 2. Perfis de usuário

| Perfil | Quem é | O que faz |
|---|---|---|
| **Organizador** | Uma pessoa da família (também participa do sorteio) | Configura o evento, cadastra participantes, gera e envia códigos, define restrições, executa o sorteio, acompanha o andamento, conduz a revelação no dia da troca |
| **Participante** | Cada membro da família | Entra com o código, preenche o gosto, abre o papelzinho |

O organizador é um participante com permissões extras. Não há perfil "visitante": sem código válido, nada além da tela de entrada é acessível.

---

## 3. Fluxos principais

### 3.1 Preparação (organizador)

1. Organizador cria o evento: nome do grupo, tipo de troca (chocolate, presente ou os dois), valor máximo, data do sorteio, data e hora da troca.
2. Cadastra cada participante com nome e, opcionalmente, WhatsApp.
3. O sistema gera um código de 6 dígitos único para cada um.
4. Organizador envia o código para cada pessoa, no privado:
   - botão **Mandar no WhatsApp** (abre `wa.me` com a mensagem pronta), ou
   - botão **Copiar mensagem**.
5. Ao usar um dos dois botões, o participante passa a constar como "código enviado".
6. Organizador cadastra as restrições ("quem não pode tirar quem"), ex.: casais.

### 3.2 Entrada (participante)

1. Abre o link do site e vê a tela de login (etiqueta de presente).
2. Digita o código de 6 dígitos (aceita colar; envia sozinho ao completar).
3. Código válido: animação de entrada e tela inicial com "Oi, {nome}".
4. Código inválido: mensagem clara e o campo limpa.
5. A sessão fica salva no aparelho; não é preciso digitar o código de novo.

### 3.3 Preferências (participante)

1. Preenche "Meu gosto" (detalhe na seção 5.3).
2. Pode editar a qualquer momento, inclusive depois do sorteio.
3. Na tela inicial, todos veem quem já preencheu (sem ver o conteúdo).

### 3.4 Sorteio (organizador)

1. Em **Organizar → Sortear agora**, confirma a ação.
2. O sistema gera o sorteio (algoritmo na seção 7) e grava o resultado.
3. Animação de papeizinhos embaralhando; ao final, "Sorteio feito. Ninguém sabe quem tirou quem, nem você."
4. Botão para copiar a mensagem de aviso para o grupo da família.
5. A partir daqui, adicionar ou remover participantes exige **refazer o sorteio**.

### 3.5 Descoberta (participante)

1. Na aba **Sorteado**, vê um papelzinho dobrado com selo.
2. Ao tocar: som de papel, o papel abre, o nome aparece "se escrevendo", sininho e confete.
3. Abaixo, as preferências da pessoa sorteada.
4. Botão **Esconder** dobra o papel de novo (para usar o celular perto de outras pessoas).

### 3.6 Dia da troca

1. Na data da troca, a tela inicial mostra um bloco coberto de papel de presente com "toque pra abrir".
2. Ao tocar, o papel rasga e aparece "É hoje!", com o horário e o lembrete do presente.
3. Para o organizador, o card **Revelação** em Organizar é liberado (antes da data ele aparece travado: "Disponível em 24 de dez").

### 3.7 Revelação no telão (organizador, no dia da troca)

1. Organizador toca em **Começar a revelação**. Abre uma tela cheia vermelha, pensada para espelhar na TV ou no notebook.
2. Tela de abertura: "Quem começa?" com o nome de todos os participantes. O organizador toca no nome de quem vai entregar o primeiro presente.
3. Tela da vez: "Quem começa é **Ana**" e um papelzinho fechado. Ao tocar em **Revelar**, o papel abre e aparece, escrito à mão, quem a Ana tirou (ex.: **Lucas**), com sininho e confete. Ana entrega o presente.
4. **Próximo**: "Agora é a vez de **Lucas**". Quem acabou de ganhar é o próximo a entregar, seguindo a corrente do sorteio até voltar a quem começou.
5. No final: "Feliz Natal!" e a corrente completa do ano (Você → Tio Beto → Ana → … → Você).
6. Controles: botões **Voltar / Revelar / Próximo**, contador "3 de 8", **Sair**. No computador: setas, espaço/Enter e Esc.
7. Os participantes **não** veem o resultado completo no site em nenhum momento; só o que aparece na TV.

---

## 4. Telas

| # | Tela | Acesso | Conteúdo principal |
|---|---|---|---|
| T1 | Entrada | Público | Etiqueta de presente com campo de 6 dígitos, ajuda "peça pra {organizador}" |
| T2 | Início | Participante | Saudação + dias até a troca (ou bloco "É hoje!"), próxima ação, combinado (valor, data, tipo), quem já preencheu |
| T3 | Meu gosto | Participante | Formulário de preferências |
| T4 | Sorteado | Participante | Antes do sorteio: aviso com data. Depois: papelzinho, nome, preferências do sorteado |
| T5 | Organizar | Organizador | Sorteio, participantes e códigos, restrições, combinado |
| M1 | Modal: enviar código | Organizador | Código grande, mensagem pronta, WhatsApp, copiar |
| M2 | Modal: adicionar participante | Organizador | Nome, WhatsApp opcional |
| M3 | Overlay: sorteio | Organizador | Animação de embaralhar e resultado sem revelar pares |
| M5 | Telão de revelação | Organizador, só no dia da troca | Tela cheia: abertura, um par por vez com papelzinho, final com a corrente completa |
| M4 | Modais de confirmação | Organizador | Sortear, refazer, remover, gerar outro código |

Navegação: barra inferior flutuante com Início, Meu gosto, Sorteado e (só para o organizador) Organizar. Um ponto vermelho em Meu gosto indica que ainda falta preencher.

---

## 5. Requisitos funcionais

### 5.1 Acesso

- **RF01** Login apenas com código numérico de 6 dígitos, único por participante dentro do evento.
- **RF02** Códigos gerados aleatoriamente pelo servidor (CSPRNG). Excluir sequências triviais (`111111`, `123456` etc.).
- **RF03** O campo aceita colar o código inteiro e envia automaticamente ao completar 6 dígitos.
- **RF04** Mensagens de erro: "Faltam dígitos no código." / "Esse código não existe. Confira a mensagem que você recebeu."
- **RF05** Sessão persistente no aparelho (cookie httpOnly, validade até 30 dias após a troca).
- **RF06** Botão de sair (no avatar/menu) encerra a sessão no aparelho.

### 5.2 Gestão de participantes (organizador)

- **RF07** Adicionar participante: nome (obrigatório, único no evento, sem diferenciar acentos e maiúsculas) e WhatsApp (opcional, DDD + número).
- **RF08** Ao adicionar, gerar código e abrir o modal de envio (M1).
- **RF09** Modal de envio com mensagem padrão: saudação, nome do grupo, código, aviso "é só seu", link do site e assinatura do organizador.
- **RF10** "Mandar no WhatsApp" abre `https://wa.me/55{numero}?text={mensagem}`. "Copiar mensagem" copia para a área de transferência.
- **RF11** Marcar `codigo_enviado = true` ao usar qualquer um dos dois botões.
- **RF12** Lista de participantes mostra status do código (enviado / não enviado) e do gosto (pronto / falta). **Os códigos não aparecem na lista**, só dentro do modal de envio.
- **RF13** "Gerar outro código": invalida o anterior na hora, encerra as sessões abertas daquele participante e reabre o modal de envio.
- **RF14** Remover participante (só antes do sorteio), com confirmação. Apaga as preferências e as restrições ligadas a ele.
- **RF15** Aviso no topo de Organizar listando quem ainda não recebeu o código.

### 5.3 Preferências ("Meu gosto")

Campos exibidos conforme o tipo de troca do evento.

**Chocolate** (tipo = chocolate ou os dois):

| Campo | Tipo | Opções |
|---|---|---|
| Gosta de chocolate? | escolha única | Gosto muito / Mais ou menos / Não gosto |
| Se "Não gosto": o que prefere ganhar | texto livre | — |
| Tipos que gosta | múltipla | Ao leite, Meio amargo, 70% cacau ou mais, Branco, Com castanhas, Recheado, Trufado, Crocante, Sem açúcar, Zero lactose, Vegano |
| Marcas preferidas | múltipla | Lacta, Nestlé, Garoto, Cacau Show, Kopenhagen, Lindt, Ferrero, Kinder, Hershey's, Brasil Cacau, Arcor |
| Se pudesse escolher um só | texto curto | — |
| Esses eu não quero | múltipla | mesma lista de tipos |

Regra: um tipo não pode estar ao mesmo tempo em "gosta" e "não quer". Marcar em um desmarca no outro.

**Presente** (tipo = presente ou os dois):

| Campo | Tipo |
|---|---|
| Lista de desejos | até 5 itens, cada um com descrição e link opcional |
| Tamanho de camisa | PP, P, M, G, GG, XG |
| Tamanho de calça | texto curto numérico |
| Tamanho de calçado | texto curto numérico |

**Sempre:**

| Campo | Tipo |
|---|---|
| Alergia ou restrição | múltipla: Amendoim, Castanhas, Lactose, Glúten, Soja |
| Mais alguma dica | texto livre (até 500 caracteres) |

- **RF16** Preferências só são visíveis para o próprio dono e para quem o tirou no sorteio. Nem o organizador vê o conteúdo.
- **RF17** Alergias aparecem em destaque vermelho no topo das preferências do sorteado.
- **RF18** Itens "não quer" aparecem riscados.

### 5.4 Sorteio

- **RF19** Disponível só para o organizador, com pelo menos 3 participantes.
- **RF20** Pode ser feito mesmo com gostos pendentes (mostra aviso).
- **RF21** Respeita: ninguém tira a si mesmo, ninguém forma par recíproco (A↔B), e as restrições cadastradas são respeitadas nos dois sentidos.
- **RF22** Se as restrições tornarem o sorteio impossível: "Com essas regras não dá pra sortear. Remova alguma."
- **RF23** Antes do dia da troca, o resultado nunca é exibido ao organizador. A interface mostra apenas quem já abriu o papelzinho.
- **RF24** Refazer sorteio: confirmação explícita; apaga resultado e visualizações.
- **RF25** Mensagem para o grupo copiável após o sorteio.

### 5.5 Descoberta

- **RF26** Antes do sorteio, a aba Sorteado mostra o papel apagado e a data prevista.
- **RF27** Registrar a primeira abertura (`visto_em`) para o painel do organizador.
- **RF28** "Esconder" volta ao papel dobrado só naquele aparelho (não altera `visto_em`).

### 5.6 Painel e comunicação (organizador)

- **RF29** Resumo: total de participantes, quantos preencheram, quantos abriram o papelzinho.
- **RF30** Lembrete copiável para quem não preencheu o gosto.
- **RF31** Editar combinado (nome, tipo, valor, datas) a qualquer momento.
- **RF32** Card **Revelação** em Organizar: travado até a data da troca ("Disponível em {data}"); liberado a partir de 00:00 do dia da troca (horário de Brasília).

### 5.6.1 Telão de revelação

- **RF32a** Acesso exclusivo do organizador, e só a partir do dia da troca. A API recusa (403) qualquer outra pessoa ou data.
- **RF32b** O organizador escolhe na abertura quem começa. A ordem segue a corrente a partir dessa pessoa: quem foi tirado é o próximo a entregar.
- **RF32c** Cada vez tem dois estados: fechado ("Agora é a vez de X" + papelzinho) e aberto (nome de quem X tirou, escrito à mão, com som e confete).
- **RF32d** Navegação: Voltar, Revelar/Próximo, Sair; teclado (depois de escolher quem começa): → / espaço / Enter avançam, ← volta, Esc sai. Comandos ficam travados enquanto o papel está abrindo.
- **RF32e** Tenta entrar em tela cheia ao abrir; tipografia escala com a tela (legível na TV a 3 m).
- **RF32f** Tela final "Feliz Natal!" com a corrente completa.
- **RF32g** Pode ser aberto quantas vezes quiser no dia (ex.: ensaio antes da festa).

### 5.7 Contagem regressiva

- **RF33** Tela inicial mostra "Faltam X dias pra troca", "A troca é amanhã" ou o bloco "É hoje!".
- **RF34** O bloco "É hoje!" começa coberto e rasga ao toque (uma vez por sessão).

---

## 6. Requisitos não funcionais

| Código | Requisito |
|---|---|
| RNF01 | Mobile first. Layout de referência: 360 a 440 px; centralizado até 440 px em telas maiores |
| RNF02 | Acessibilidade WCAG 2.1 AA: contraste, foco visível, rótulos em todos os campos, navegação por teclado |
| RNF03 | Respeitar `prefers-reduced-motion`: sem animações e sem confete |
| RNF04 | Carregamento inicial < 2 s em 4G; página < 300 KB sem fontes |
| RNF05 | Sem dependência de arquivos de áudio: sons gerados por Web Audio API |
| RNF06 | Idioma pt-BR; datas e valores no formato brasileiro |
| RNF07 | Funciona nos 2 últimos anos de Chrome, Safari iOS e Samsung Internet |
| RNF08 | Disponibilidade durante novembro a dezembro; backup diário do banco |

---

## 7. Algoritmo do sorteio

Gera uma **corrente única** (ciclo Hamiltoniano): A → B → C → … → A.

```
entrada: participantes P, restrições R (pares não ordenados)
repita até 5000 vezes:
    ordem = embaralhar(P)            // Fisher–Yates com CSPRNG
    se para todo i: (ordem[i], ordem[(i+1) % n]) não está em R:
        retorna { ordem[i] → ordem[(i+1) % n] }
retorna erro "impossível com essas regras"
```

Por que corrente única:

- ninguém tira a si mesmo;
- não existe par recíproco (A tira B e B tira A), que estraga a surpresa;
- com n ≥ 3 sempre há solução sem restrições.

O sorteio roda **no servidor**. O cliente nunca recebe o mapa completo, só o próprio sorteado.

---

## 8. Modelagem de dados

Banco: **Supabase** (Postgres), projeto próprio do Amigo Secreto. O script completo está na seção 8.4 e vai junto como `schema-supabase.sql`.

Como usamos o Supabase:

- **Só como banco Postgres.** O login é o nosso (código de 6 dígitos + sessão em cookie). Não usamos Supabase Auth.
- **O navegador nunca fala com o Supabase.** Toda leitura e escrita passa pela API do Next.js na Vercel, que conecta direto no Postgres. A chave pública (`anon`) não é usada no front.
- **Data API desligada** (Project Settings → Data API). A API automática do Supabase nem existe nos nossos projetos; o site não precisa dela.
- **RLS ligado em todas as tabelas, sem nenhuma policy.** Segunda camada: se a Data API for ligada por engano, mesmo quem descobrir a URL e a chave pública não recebe nada. O servidor conecta com o usuário dono das tabelas, que não é afetado pelo RLS.
- **Tipos nativos do Postgres:** `uuid` com `gen_random_uuid()`, `boolean`, `timestamptz`, listas como `text[]` e a lista de desejos como `jsonb`.
- **Migrations versionadas** no repositório (`supabase/migrations/`), aplicadas com a Supabase CLI.

### 8.1 Diagrama

```
evento 1───N participante 1───1 preferencia
   │              │
   │              └──N sessao
   │
   ├──N restricao (participante_a, participante_b)
   │
   └──N sorteio_par (quem_da → quem_recebe)

tentativa_login   (independente: limite de tentativas por IP)
```

### 8.2 Tabelas

**evento**

| Campo | Tipo | Observação |
|---|---|---|
| id | uuid PK | `gen_random_uuid()` |
| nome | varchar(80) | "Família Silva" |
| tipo_troca | text | `chocolate`, `presente` ou `ambos` |
| valor_maximo | numeric(10,2) | |
| data_sorteio | date | só informativa |
| data_troca | timestamptz | horário de Brasília na interface |
| sorteado_em | timestamptz | nulo = ainda não sorteou |
| criado_em | timestamptz | |

**participante**

| Campo | Tipo | Observação |
|---|---|---|
| id | uuid PK | |
| evento_id | uuid FK | |
| nome | varchar(60) | como aparece na tela |
| nome_normalizado | varchar(60) | minúsculo e sem acento; único por evento |
| whatsapp | varchar(15) | só dígitos, opcional |
| codigo_hmac | char(64) | HMAC-SHA256 do código com um segredo do servidor; único. O código em si nunca é gravado |
| codigo_enviado | boolean | |
| organizador | boolean | no máximo um por evento |
| visto_em | timestamptz | primeira abertura do papelzinho |
| ultimo_acesso_em | timestamptz | mostrado ao próprio participante |
| ultimo_aparelho | varchar(80) | ex.: "iPhone · Safari" |
| criado_em | timestamptz | |

> Como o código não é gravado, "Enviar de novo" sempre **gera um código novo** (decisão 12.1). O código só aparece em claro no modal de envio, logo depois de gerado.

**preferencia**

| Campo | Tipo | Observação |
|---|---|---|
| participante_id | uuid PK/FK | |
| gosta_chocolate | text | `sim`, `pouco`, `nao` |
| alternativa | varchar(500) | quando não gosta de chocolate |
| tipos | text[] | `{"Ao leite","Trufado"}` |
| marcas | text[] | |
| favorito | varchar(200) | |
| nao_quer | text[] | |
| alergias | text[] | |
| desejos | jsonb | `[{"titulo":"…","link":"…"}]`, até 5 |
| tam_camisa, tam_calca, tam_calcado | varchar(5) | |
| dica | varchar(500) | |
| atualizado_em | timestamptz | |

**restricao**

| Campo | Tipo | Observação |
|---|---|---|
| id | uuid PK | |
| evento_id | uuid FK | |
| participante_a | uuid FK | sempre o menor dos dois IDs |
| participante_b | uuid FK | `check (participante_a < participante_b)` evita duplicata invertida |

**sorteio_par**

| Campo | Tipo | Observação |
|---|---|---|
| evento_id | uuid FK | PK (evento_id, quem_da) |
| quem_da | uuid FK | |
| quem_recebe | uuid FK | único por evento; diferente de quem_da |

**sessao**

| Campo | Tipo | Observação |
|---|---|---|
| token_hash | char(64) PK | SHA-256 do token que vai no cookie |
| participante_id | uuid FK | |
| criado_em, expira_em | timestamptz | |
| user_agent | varchar(200) | |

**tentativa_login**

| Campo | Tipo | Observação |
|---|---|---|
| id | bigint identity PK | |
| ip_hash | char(64) | SHA-256 do IP (não guardamos o IP em si) |
| sucesso | boolean | |
| quando | timestamptz | |

### 8.3 Regras de acesso (resumo)

| Dado | Dono | Quem o tirou | Organizador | Outros |
|---|---|---|---|---|
| Nome, avatar, "gosto preenchido?" | ✓ | ✓ | ✓ | ✓ |
| Conteúdo das preferências | ✓ | ✓ | ✗ | ✗ |
| Quem eu tirei | ✓ | — | ✗ | ✗ |
| Mapa completo do sorteio | ✗ | ✗ | só no telão, a partir do dia da troca | ✗ |
| Código de acesso | ✗ | ✗ | só no modal de envio | ✗ |

---

### 8.4 Script de criação (Supabase / Postgres)

Primeira migration do projeto: `supabase/migrations/0001_schema.sql`. Também vai junto como `schema-supabase.sql`; dá para colar direto no SQL Editor do Supabase.

```sql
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
```

Consultas-chave:

```sql
-- Limite de tentativas: erros do IP nos últimos 15 minutos
select count(*) from tentativa_login
 where ip_hash = $1 and not sucesso
   and quando > now() - interval '15 minutes';

-- Quem eu tirei (nunca expor o mapa inteiro)
select p.id, p.nome
  from sorteio_par s
  join participante p on p.id = s.quem_recebe
 where s.evento_id = $1 and s.quem_da = $2;

-- Refazer sorteio (numa transação)
delete from sorteio_par  where evento_id = $1;
update participante set visto_em = null where evento_id = $1;
update evento set sorteado_em = null where id = $1;

-- Manutenção diária (cron): limpa sessões vencidas e tentativas antigas
delete from sessao          where expira_em < now();
delete from tentativa_login where quando < now() - interval '1 day';

-- Limpeza final (janeiro): apaga tudo do evento em cascata
delete from evento where id = $1;
```

---

## 9. API (sugestão REST)

| Método | Rota | Quem | Descrição |
|---|---|---|---|
| POST | `/api/entrar` | público | `{codigo}` → cria sessão |
| POST | `/api/sair` | participante | encerra sessão |
| GET | `/api/eu` | participante | dados do participante, evento e status |
| GET | `/api/participantes` | participante | lista pública (nome, avatar, gosto preenchido, visto) |
| PUT | `/api/eu/preferencias` | participante | salva o gosto |
| GET | `/api/eu/sorteado` | participante | nome + preferências de quem tirei; marca `visto_em` |
| PATCH | `/api/evento` | organizador | edita combinado |
| POST | `/api/participantes` | organizador | cria + retorna código em claro (uma vez) |
| POST | `/api/participantes/:id/novo-codigo` | organizador | gera novo código, derruba sessões |
| POST | `/api/participantes/:id/enviado` | organizador | marca código enviado |
| DELETE | `/api/participantes/:id` | organizador | só antes do sorteio |
| POST/DELETE | `/api/restricoes` | organizador | |
| POST | `/api/sorteio` | organizador | executa |
| DELETE | `/api/sorteio` | organizador | refaz (apaga pares e vistos) |
| GET | `/api/revelacao?inicio={id}` | organizador | pares na ordem da corrente a partir de quem começa; 403 antes do dia da troca |

---

## 10. Segurança

- Códigos de 6 dígitos (1 milhão de combinações) + **limite de tentativas**: 5 erros por IP a cada 15 min, bloqueio progressivo. Sem isso, o código é adivinhável.
- O código nunca é gravado: guardamos só o HMAC-SHA256 dele com um segredo do servidor (`CODIGO_SEGREDO`). Sem esse segredo, quem copiar o banco não consegue descobrir os códigos.
- Cookie de sessão `httpOnly`, `Secure`, `SameSite=Lax`.
- Todo controle de acesso no servidor (tabela 8.3). O cliente nunca recebe dados que o usuário não pode ver.
- No Supabase: RLS ligado em todas as tabelas sem policies, permissões revogadas de `anon` e `authenticated`, e a string de conexão do banco só nas variáveis de ambiente da Vercel.
- "Gerar outro código" invalida todas as sessões do participante.
- **Transparência para o participante:** na tela inicial, "Último acesso: {data}, {aparelho}". Se o organizador entrar como outra pessoa, ela percebe.
- Sanitizar todo texto livre (dicas, desejos, links). Links da lista de desejos abrem com `rel="noopener noreferrer"`.
- Sem dados sensíveis além de nome e WhatsApp opcional. Apagar o evento 60 dias após a troca (ou oferecer botão "apagar tudo").

---

## 11. Identidade visual e interação

### 11.1 Direção

Partimos do site de 2025 (vermelho, tipografia festiva) e o tornamos mais limpo e autoral. O conceito: **papel de presente, etiqueta e papelzinho dobrado**, objetos reais do amigo secreto em família.

### 11.2 Tokens

| Token | Valor | Uso |
|---|---|---|
| `--papel` | `#b31f2a` | fundo (papel de presente) |
| `--papel-esc` | `#8e1520` | degradê do fundo |
| estampa | SVG de estrelinhas brancas, 17% de opacidade, tile 132 px | sobre o fundo |
| `--branco` | `#ffffff` | blocos de conteúdo |
| `--tinta` | `#1c1f24` | texto principal |
| `--texto` | `#4b5563` | texto secundário |
| `--suave` | `#8a909a` | rótulos, metadados |
| `--linha` | `#ececef` | divisórias |
| `--verm` | `#d42426` | ações primárias, alertas |
| `--verde` | `#1f7a4d` | sucesso, WhatsApp |
| caneta | `#1d3f8f` | texto manuscrito (nome sorteado, etiqueta) |
| raio | 16 px blocos · 12 px botões e campos · 999 px chips | |

### 11.3 Tipografia (Google Fonts)

| Fonte | Uso |
|---|---|
| **Gloock** | títulos e logo ("Amigo Secreto", títulos de tela, "É hoje!") |
| **Schibsted Grotesk** 400–700 | todo o texto da interface |
| **Reenie Beanie** | só onde algo é "escrito à mão": "Seu código" na etiqueta, nome sorteado, iniciais nos papeizinhos |

### 11.4 Animações

| Momento | Animação | Duração |
|---|---|---|
| Código errado | etiqueta treme | 350 ms |
| Login certo | etiqueta solta do cordão e cai; nova tela sobe | 700 ms + 500 ms |
| Papelzinho aguardando | balança a cada ~3 s | contínua |
| Abrir papelzinho | aba dobra para trás; papel abre; nome "se escreve" (clip-path) | 500 ms + 900 ms |
| Revelação do papelzinho | confete com as cores da marca | ~2 s |
| Telão: revelar par | papelzinho grande abre; nome se escreve; sininho + confete | 500 ms + 1 s |
| Sorteio | papeizinhos com iniciais se embaralham e depois empilham | 2,4 s |
| É hoje | papel de presente rasga ao meio com borda irregular | 1 s |

Todas desligadas com `prefers-reduced-motion`.

### 11.5 Sons

Gerados por Web Audio API (sem arquivos). Só tocam após interação do usuário. Botão de alto-falante no topo para silenciar; preferência salva no aparelho.

| Som | Quando |
|---|---|
| Vento curto | etiqueta cai no login |
| Papel desdobrando | abrir o papelzinho |
| Sininho (2 toques) | nome terminou de aparecer; fim do sorteio; depois do rasgo; ao religar o som |
| Papéis embaralhando | durante o sorteio |
| Rasgo de papel | bloco "É hoje!" |

### 11.6 Tom de voz

Português do dia a dia, frases curtas, como alguém da família escreveria. Sem emojis na interface. Botões dizem exatamente o que fazem ("Sortear agora", "Copiar mensagem", "Gerar outro código"). Erros explicam o que fazer.

---

## 12. Decisões em aberto (para a equipe)

1. ~~**Reenvio de código:**~~ **Decidido:** "Enviar de novo" sempre gera um código novo (o código não é gravado). O botão passa a se chamar "Gerar e enviar novo código".
2. **Crianças:** o organizador preenche o gosto por elas? (precisaria de "editar gosto de outro participante").
3. **Mais de um organizador?** Na v1, só um.
4. **Lembretes automáticos:** ficam para a v2 (exigem envio de mensagens).
5. ~~**Banco:**~~ **Decidido:** Supabase (Postgres), plano gratuito, região São Paulo.

---

## 13. Linguagem, stack e hospedagem

### 13.1 Linguagem: TypeScript

Uma linguagem só para tela e servidor. Quem mexe no front entende o back, os tipos (ex.: `Preferencia`, `Participante`) são compartilhados, e erros de digitação aparecem antes de ir ao ar.

| Opção | Prós | Contras | Veredito |
|---|---|---|---|
| **TypeScript + Next.js** | Front e API no mesmo projeto; roda nativo na Vercel (onde estava o site de 2025); ótimo suporte a Postgres | Curva de aprendizado do App Router | **Recomendado** |
| Python + FastAPI (API) + front separado | Fácil de ler; bom suporte a Postgres | Dois projetos e dois deploys | Alternativa se a equipe só sabe Python |
| Java + Spring Boot | Robusto | Pesado para um site deste tamanho; não roda na Vercel | Não recomendado aqui |

### 13.2 Stack

| Camada | Escolha | Por quê |
|---|---|---|
| Framework | **Next.js (App Router)** | páginas e rotas de API (`app/api/...`) no mesmo projeto |
| Banco | **Supabase** (Postgres), região São Paulo | painel para ver e editar dados, migrations com a CLI, plano gratuito suficiente |
| Acesso a dados | **`postgres`** (postgres.js) com SQL direto, numa camada `lib/db/*.ts` por tabela | leve, tipado, transações simples. Drizzle ORM é uma alternativa válida se a equipe preferir |
| Login | **próprio** (código + cookie), sem Supabase Auth | o fluxo de código de 6 dígitos sem email não existe pronto no Supabase Auth |
| Validação | **Zod** | valida o que chega na API e gera os tipos TypeScript |
| Estilo | **CSS Modules** com os tokens da seção 11.2 em `globals.css` | o visual é autoral; não precisa de biblioteca de componentes |
| Fontes | **`next/font/google`** | Gloock, Schibsted Grotesk e Reenie Beanie servidas pelo próprio site |
| Sons e animações | **Web Audio API + CSS** (já prototipados) | zero dependências |
| Testes | **Vitest** (sorteio e regras de acesso) + **Playwright** (fluxos principais) | os critérios da seção 14 viram testes |

### 13.3 Estrutura de pastas

```
amigo-secreto/
├─ app/
│  ├─ (publico)/entrar/page.tsx       # T1 etiqueta
│  ├─ (app)/inicio/page.tsx           # T2
│  ├─ (app)/gosto/page.tsx            # T3
│  ├─ (app)/sorteado/page.tsx         # T4
│  ├─ (app)/organizar/page.tsx        # T5 (só organizador)
│  ├─ (app)/revelacao/page.tsx        # M5 telão (só organizador, no dia)
│  └─ api/…                           # rotas da seção 9 + api/interno/manutencao (cron)
├─ components/                        # Etiqueta, Papelzinho, Rasgo, Embaralhar, Telao…
├─ lib/
│  ├─ db/sql.ts                       # conexão com o Supabase
│  ├─ db/participantes.ts, sorteio.ts, preferencias.ts…
│  ├─ auth.ts                         # código, HMAC, sessão, limite de tentativas
│  ├─ sorteio.ts                      # algoritmo da seção 7 (puro, testável)
│  └─ sons.ts                         # Web Audio
├─ supabase/migrations/0001_schema.sql
├─ vercel.json                        # cron diário
└─ tests/
```

### 13.4 Conexão com o Supabase na Vercel

Na Vercel cada acesso pode rodar numa função nova, que abre conexões curtas. Por isso a conexão usa o **pooler do Supabase em modo transação (porta 6543)**, que é o indicado para funções serverless. Nesse modo não há prepared statements, então eles ficam desligados no driver.

```ts
// lib/db/sql.ts
import postgres from 'postgres';

const g = globalThis as unknown as { __sql?: postgres.Sql };

export const sql = (g.__sql ??= postgres(process.env.DATABASE_URL!, {
  prepare: false,     // obrigatório no pooler em modo transação
  max: 1,             // uma conexão por instância da função
  idle_timeout: 20,   // fecha conexão ociosa após 20 s
  connect_timeout: 10,
}));
```

Uso:

```ts
// consulta simples
const [eu] = await sql`select id, nome from participante where id = ${id}`;

// operação com várias instruções (sorteio): tudo ou nada
await sql.begin(async (tx) => {
  await tx`delete from sorteio_par where evento_id = ${eventoId}`;
  await tx`insert into sorteio_par ${tx(pares, 'evento_id', 'quem_da', 'quem_recebe')}`;
  await tx`update evento set sorteado_em = now() where id = ${eventoId}`;
});
```

### 13.5 Hospedagem

| Item | Escolha |
|---|---|
| Site + API | **Vercel**, plano Hobby (gratuito, uso pessoal), região `gru1` (São Paulo) |
| Banco | **Supabase**, plano Free, região South America (São Paulo), perto da Vercel e da família |
| Domínio | o `*.vercel.app` padrão, ou um domínio próprio se quiserem |
| Deploy | a cada push na branch `main`; branches viram links de prévia para a equipe testar |
| Migrations | `npx supabase db push --remote` a partir de `supabase/migrations/`, depois de `supabase link` |

Variáveis de ambiente (só na Vercel e no `.env.local` de cada dev, nunca no repositório):

| Variável | Conteúdo |
|---|---|
| `DATABASE_URL` | string do **Transaction pooler** (porta 6543), em Supabase → Connect |
| `DATABASE_URL_DIRECT` | string do **Session pooler** (porta 5432), só para migrations e scripts |
| `CODIGO_SEGREDO` | 32+ bytes aleatórios para o HMAC dos códigos |
| `SESSAO_SEGREDO` | 32+ bytes aleatórios para assinar o cookie |
| `CRON_SECRET` | segredo que a Vercel envia ao chamar o cron |

### 13.6 Cuidados com o plano gratuito do Supabase

1. **Pausa por inatividade.** Projetos gratuitos com pouca atividade no banco por uma semana são pausados. Entre o sorteio e a troca a família pode ficar dias sem entrar. Solução: um **cron diário da Vercel** (`vercel.json`) chama `/api/interno/manutencao`, que faz a limpeza da seção 8.4. Isso já conta como atividade e mantém o projeto acordado. Se mesmo assim pausar, dá para retomar pelo painel do Supabase, com os dados intactos.
2. **Sem backup automático no plano gratuito.** O mesmo cron exporta as tabelas em JSON para o Vercel Blob uma vez por dia. Antes de cada momento importante (sorteio, dia da troca), exportar também manualmente com `supabase db dump`.
3. **Limites de tamanho:** 500 MB de banco. Este projeto usa menos de 1 MB.
4. **Conexões:** sempre pelo pooler na porta 6543 (seção 13.4), nunca a conexão direta, nas funções da Vercel.

### 13.7 Checklist antes de ir ao ar

- [ ] Projeto Supabase criado na região São Paulo, em nome de alguém da equipe (o dono recebe os emails de aviso).
- [ ] Migration `0001_schema.sql` aplicada; o painel do Supabase não mostra nenhum alerta de "RLS desabilitado".
- [ ] Data API desligada no projeto, e RLS sem policies e sem permissões para `anon`/`authenticated` conferidos no SQL Editor (`pg_class.relrowsecurity`, `pg_policies`, `has_table_privilege`).
- [ ] Variáveis de ambiente na Vercel; nenhum segredo no repositório.
- [ ] Cron diário rodando (ver em Vercel → Cron Jobs) e um export de teste restaurado num projeto vazio.
- [ ] Limite de tentativas de login testado (5 erros → bloqueio de 15 min).
- [ ] Data de limpeza combinada (sugestão: 31 de janeiro).

---

## 14. Critérios de aceite (v1)

- [ ] Organizador cria evento, adiciona 8 pessoas e envia códigos por WhatsApp e copiar.
- [ ] Participante entra só com o código; código errado mostra erro e não entra.
- [ ] Depois de 5 tentativas erradas do mesmo IP, novas tentativas ficam bloqueadas por 15 min.
- [ ] Participante preenche o gosto; tipo marcado em "gosta" sai de "não quer" e vice-versa.
- [ ] Tela inicial mostra quem preencheu, sem mostrar o conteúdo.
- [ ] Sorteio com restrição de casal nunca coloca o casal junto (testar 1000 execuções).
- [ ] Nenhum sorteio tem auto-tirada nem par recíproco (testar 1000 execuções).
- [ ] Organizador não consegue ver o resultado por nenhuma rota da API.
- [ ] Participante vê apenas o próprio sorteado e as preferências dele.
- [ ] "Gerar outro código" derruba a sessão aberta da pessoa.
- [ ] Telão de revelação: travado antes do dia da troca; liberado só para o organizador no dia; `/api/revelacao` responde 403 para participantes e para datas anteriores.
- [ ] Telão começa por quem o organizador escolher, segue a corrente (quem foi tirado entrega em seguida), passa por todos e termina em "Feliz Natal!".
- [ ] Com `prefers-reduced-motion`, nenhuma animação roda.
- [ ] Sons só tocam após interação e respeitam o botão de mudo.
- [ ] Lighthouse mobile: Acessibilidade ≥ 95, Performance ≥ 90.

---

## 15. Roadmap pós-v1

- "Já comprei" (organizador vê quantos faltam comprar, sem saber quem).
- Histórico entre anos: evitar repetir quem tirou quem no ano anterior.
- Mural de fotos da troca.
- Lembretes automáticos (WhatsApp Business API ou email).
- PWA instalável com notificação no dia do sorteio e da troca.
