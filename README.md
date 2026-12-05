# family-gifts

Family Secret Santa: private access codes, chocolate preferences, a fair draw and a TV reveal on Christmas night.

Site do amigo secreto de Natal da família. Quem organiza cadastra os participantes e manda um código de 6 dígitos para cada um. Cada pessoa entra com o código, conta do que gosta e, depois do sorteio, abre o papelzinho para descobrir quem tirou. No dia da troca, a revelação acontece numa tela para espelhar na TV.

> **Status:** em construção. A troca é em 24/12/2026.

## Como funciona

1. **Organizar:** quem organiza cria o evento (valor, datas, tipo de troca), cadastra a família e envia o código de cada um pelo WhatsApp.
2. **Meu gosto:** cada pessoa entra com o código e preenche as preferências: chocolates favoritos, o que não quer, alergias, lista de desejos.
3. **Sorteio:** uma corrente única (A → B → C → … → A). Ninguém tira a si mesmo, ninguém forma par com quem o tirou, e as restrições (ex.: casais) são respeitadas. Nem quem organiza sabe o resultado.
4. **Papelzinho:** cada pessoa abre o seu e vê quem tirou e as preferências dessa pessoa.
5. **Revelação:** no dia da troca, quem organiza escolhe quem começa e revela os pares um por um na TV.

## Stack

- **Next.js** (App Router) + **TypeScript**
- **Supabase** (Postgres), acessado só pelo servidor
- **Vercel** para hospedagem
- **Zod**, **CSS Modules**, **Vitest** e **Playwright**

## Rodando localmente

Pré-requisitos: Node.js 20+ e uma conta no Supabase. A [Supabase CLI](https://supabase.com/docs/guides/cli) roda pelo `npx`, sem instalar.

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env.local
# preencha com os dados do projeto Supabase de desenvolvimento

# 3. Criar as tabelas no banco (uma vez por projeto Supabase)
npx supabase@latest login
npx supabase@latest link --project-ref <ref-do-projeto>
npx supabase@latest db push --remote   # sem --remote, a CLI tenta um banco local no Docker

# 4. Popular com dados de teste (os códigos aparecem no terminal)
#    Só roda em banco de desenvolvimento: se houver outro evento além da "Família Silva", ele para.
npm run seed

# 5. Rodar
npm run dev
```

Abra http://localhost:3000 e entre com um dos códigos impressos pelo seed.

## Estrutura

```
app/                    páginas e rotas de API
components/             etiqueta, papelzinho, telão…
lib/                    banco, login, sorteio, sons
supabase/migrations/    schema do banco
docs/
  REQUISITOS.md         especificação completa
  prototipo.html        protótipo navegável (abra no navegador)
```

## Documentação

- **[docs/REQUISITOS.md](docs/REQUISITOS.md):** fluxos, telas, requisitos, modelagem, API, segurança e identidade visual.
- **[docs/prototipo.html](docs/prototipo.html):** o protótipo com o visual final. Baixe e abra no navegador; o código de teste do organizador é `111111`.
## Como contribuir

Veja o [CONTRIBUTING.md](CONTRIBUTING.md): etapas e responsáveis, como criar branches, padrão de commits e Pull Requests.
