# Como contribuir

Guia de trabalho da dupla: quem faz cada etapa, como criar branches e como uma mudança chega na `main`.

A especificação completa está em [docs/REQUISITOS.md](docs/REQUISITOS.md).

## Etapas

A troca é em **24/12/2026** e o sorteio precisa acontecer antes. Prioridade, combinada em 18/12:

1. **Até ~21/12:** etapas 5 a 8 (o mínimo para a família usar) e o deploy na Vercel.
2. **Até 24/12, se der tempo:** etapa 9 (telão). Sem ela, a revelação acontece na festa do jeito tradicional.
3. **Depois do Natal:** etapas 10 a 12. Até lá, o backup é manual (`supabase db dump`) antes do sorteio.

Status: `a fazer` · `em andamento` · `em revisão` (PR aberto) · `feito` (PR na `main`)

| # | Etapa | O que entrega | Responsável | Branch | Depende de | Status |
|---|---|---|---|---|---|---|
| 1 | Base | Next.js + TypeScript, ESLint, Prettier, Vitest, CI, licença, tokens, fontes, fundo | RonaldWBJr | `chore/base-setup` | — | feito |
| 2 | Banco | migration aplicada, `lib/db/sql.ts`, seed com família de teste | Gustadev-7 | `feat/database` | 1 | feito |
| 3 | Sorteio | `lib/sorteio.ts` + testes (1000 execuções) | Gustadev-7 | `feat/sorteio-and-access` | 1 | feito |
| 4 | Acesso | código + HMAC, `/api/entrar`, sessão, limite de tentativas, tela de entrada | Gustadev-7 | `feat/sorteio-and-access` | 2 | feito |
| 5 | Organizar | combinado, participantes, envio do código, restrições | a definir | `feat/organizar` | 4 | a fazer |
| 6 | Meu gosto | formulário de preferências (seção 5.3) | a definir | `feat/meu-gosto` | 4 | a fazer |
| 7 | Início | saudação, contagem, combinado, quem já preencheu | a definir | `feat/inicio` | 4 | a fazer |
| 8 | Sorteio e papelzinho | `/api/sorteio`, animação de embaralhar, aba Sorteado | a definir | `feat/papelzinho` | 3, 5, 6 | a fazer |
| 9 | Telão | revelação para a TV (seção 3.7) | a definir | `feat/telao` | 8 | a fazer (se der tempo) |
| 10 | Acabamento | "É hoje!", sons, animação de login, cron e backup, Playwright | a definir | `feat/finishing` | 8 | depois do Natal |
| 11 | Modo demo | `DEMO_MODE`, família fictícia, reset diário, deploy da demo | a definir | `feat/demo-mode` | 10 | depois do Natal |
| 12 | README | README de portfólio em inglês | a definir | `docs/portfolio-readme` | 11 | depois do Natal |

Depois da etapa 1, dá para dividir em duas frentes em paralelo:

- **Servidor e dados:** etapas 2, 3 e 4, as rotas de API das etapas 5 a 8, cron e backup.
- **Telas e visual:** componentes base, telas com dados falsos (entrada, Meu gosto, Organizar, Início, Sorteado), animações, telão e sons.

Uma etapa grande pode virar mais de uma branch (ex.: `feat/organizar-api` e `feat/organizar-ui`). Nesse caso, acrescente uma linha na tabela.

**Ao pegar uma etapa:** coloque seu usuário do GitHub em "Responsável" e mude o status para `em andamento`, num PR pequeno ou no primeiro commit da branch. Assim o outro sabe que ela já tem dono.

## Branches

Ninguém commita direto na `main`. Toda tarefa, por menor que seja, tem a sua branch.

### Nome da branch

Em inglês, no formato `<tipo>/<descricao-curta>`, com o mesmo tipo do commit principal:

| Tipo | Quando usar | Exemplo |
|---|---|---|
| `feat/` | funcionalidade nova | `feat/access` |
| `fix/` | correção de bug | `fix/login-cookie` |
| `docs/` | só documentação | `docs/update-requisitos` |
| `chore/` | configuração, dependências | `chore/base-setup` |
| `test/` | só testes | `test/sorteio-restricoes` |
| `style/` | visual, CSS | `style/etiqueta-spacing` |
| `refactor/` | reorganizar sem mudar o comportamento | `refactor/db-queries` |
| `ci/` | GitHub Actions | `ci/cache-npm` |

Nomes do domínio ficam em português, iguais aos do banco (`sorteio`, `participante`, `preferencia`).

### Passo a passo

```bash
# 1. Atualizar a main
git checkout main
git pull

# 2. Criar a branch a partir dela
git checkout -b feat/access

# 3. Trabalhar e commitar aos poucos
git add <arquivos>
git commit -m "feat: add login rate limit"

# 4. Enviar a branch para o GitHub
git push -u origin feat/access

# 5. Abrir o Pull Request (pelo site do GitHub ou pelo gh)
gh pr create --fill
```

### Commits

Padrão **Conventional Commits**, em inglês e no imperativo: `tipo: o que a mudança faz`.

```
feat: add login rate limit
fix: clear pin input after wrong code
docs: describe demo mode in requirements
test: cover reciprocal pairs in sorteio
```

Commits pequenos, um assunto por commit. Se uma decisão do projeto mudar, atualize o `docs/REQUISITOS.md` no mesmo commit.

### Pull Request

- Um PR por etapa, ou menos. PR pequeno é revisado mais rápido e dá menos conflito.
- O título do PR segue o padrão dos commits, porque vira a mensagem do commit na `main`.
- Na descrição: o que muda, como testar e, se houver, prints da tela (só com dados fictícios).
- O CI (lint, typecheck, testes e build) precisa estar verde.
- **O outro revisa** antes do merge. Ninguém faz merge do próprio PR sem revisão.
- Merge sempre com **"Squash and merge"**. Depois, apague a branch.

### Manter a branch atualizada

Se a `main` andou enquanto você trabalhava:

```bash
git checkout main
git pull
git checkout feat/access
git merge main
# resolva os conflitos, se houver, e:
git push
```

## Combinados

- **Banco:** cada um usa o projeto `family-gifts-dev` no `.env.local`. Só a Vercel aponta para produção.
- **Migrations novas:** `supabase/migrations/000N_descricao.sql`, em sequência. Dê `git pull` antes de criar, para não repetir o número.
- **Tipos compartilhados** ficam em `lib/types.ts`. Quem mudar um tipo avisa o outro no PR.
- **Segredos** (senhas, `.env.local`) só por mensagem privada. Nunca no repositório, em issue ou em PR.
- **Privacidade:** nenhum nome, print ou dado real da família no código, nos testes, no seed, em issues ou em PRs. Use os nomes fictícios do protótipo: Família Silva, Você, Vó Lúcia, Tio Beto, Tia Carla, Lucas, Ana, Pai e Mãe.
