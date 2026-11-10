# Design: registro de cargas, treino do dia e botão "Feito"

## Resumo Didático

**O que é:** o projeto para transformar a ficha (hoje só leitura) num app de academia. O app mostra o treino que toca fazer hoje, deixa ajustar a carga de cada exercício com − e + e, ao tocar em "Feito", grava tudo num banco para análise.

**Como funciona:**
- **Celular primeiro:** a tabela vira um card por exercício, com todas as informações visíveis e sem rolagem para o lado.
- **Seletor no topo:** botões A–F e "Todos". O app abre sozinho no próximo treino depois do último "Feito".
- **Carga −/+:** um valor por exercício, com passo de 1 kg, que também aceita digitação. Já vem preenchido com a carga usada da última vez.
- **"Feito":** envia a sessão (aluno, treino, data e cargas) para o banco **Neon** (Postgres na nuvem, grátis), passando por uma **função serverless** da Vercel (um pequeno código que roda no servidor só quando chamado).
- **Rascunho local:** enquanto você treina, as cargas ficam guardadas no próprio celular. Se a página recarregar ou a internet cair, nada se perde.

**Diagrama:**
```mermaid
sequenceDiagram
  participant C as Celular (React)
  participant L as localStorage (rascunho)
  participant F as /api (Vercel)
  participant N as Neon Postgres
  C->>F: GET /api/estado?aluno=vinicius
  F->>N: último treino feito + últimas cargas
  N-->>F: linhas
  F-->>C: { proximo: "C", cargas: {...} }
  C->>L: salva cada ajuste −/+
  C->>F: POST /api/sessao (Feito)
  F->>N: INSERT sessão + cargas (transação)
  F-->>C: ok → limpa rascunho, avança p/ D
```

**Por que assim:** o banco no servidor permite usar o app em qualquer aparelho e analisar o histórico com SQL. Descartamos guardar só no celular (`localStorage`): é mais simples, mas perde os dados ao trocar de aparelho ou limpar o navegador. O rascunho local cobre o ponto fraco do servidor, que é a internet instável na academia.

---

## 1. Decisões (respostas de 10/11/2026)
| Tema | Decisão |
|---|---|
| Banco | Neon: banco `treino` no projeto existente `vinnai` (conta no plano pago Launch; custo extra ~zero), acesso via Vercel Functions |
| Alunos | Karla e Vinicius, histórico separado por `aluno` |
| Carga | 1 valor/exercício (kg), passo 1 kg, digitável |
| Layout | via `/frontend-design:frontend-design`, mobile-first |

## 2. Arquitetura
```
api/                          # Vercel Functions (Node, raiz do repo)
  _db.ts                      # cliente @neondatabase/serverless (lê DATABASE_URL)
  _validar.ts                 # whitelist aluno, sanitização
  estado.ts                   # GET  próximo treino + últimas cargas
  sessao.ts                   # POST registra "Feito"
db/schema.sql                 # DDL versionado (rodado 1x via Composio NEON_MCP_RUN_SQL)
src/
  data/types.ts               # + Aluno, EstadoAluno, SessaoPayload
  lib/api.ts                  # fetch estado / postar sessão
  lib/rascunho.ts             # localStorage try/catch, chave treino:<aluno>:<treino>
  lib/proximoTreino.ts        # pura: (ids, ultimoId) -> próximo (cíclico)
  hooks/useTreinoDoDia.ts     # orquestra estado remoto + rascunho + seleção
  components/
    SeletorTreino.tsx         # A..F + Todos (chips sticky no topo)
    TreinoCard.tsx            # refeito: lista de ExercicioItem
    ExercicioItem.tsx         # card do exercício (GIF + infos + CargaControle)
    CargaControle.tsx         # − [ input ] +   (kg)
    BotaoFeito.tsx            # estados: idle | enviando | ok | erro(retry)
  pages/Karla.tsx, Vinicius.tsx  # passam aluno + treinos ao componente comum
  components/PaginaTreino.tsx # lógica comum (seletor + cards + Feito); páginas só têm header/legenda
```
Regra: arquivos pequenos, sem mutação (`setState` com cópias; `{...cargas, [ex]: v}`).

## 3. Banco (Neon)
```sql
CREATE TABLE sessoes (
  id         bigserial PRIMARY KEY,
  aluno      text NOT NULL CHECK (aluno IN ('karla','vinicius')),
  treino_id  text NOT NULL,              -- 'A'..'F'
  titulo     text NOT NULL,              -- snapshot (ex.: 'Treino A — Segunda')
  feito_em   timestamptz NOT NULL DEFAULT now(),
  cliente_id uuid UNIQUE NOT NULL        -- idempotência (clique duplo/retry)
);
CREATE TABLE cargas (
  sessao_id  bigint NOT NULL REFERENCES sessoes(id) ON DELETE CASCADE,
  ordem      smallint NOT NULL,
  exercicio  text NOT NULL,              -- nome do exercício (chave estável entre blocos)
  carga_kg   numeric(5,1) NOT NULL CHECK (carga_kg BETWEEN 0 AND 999),
  PRIMARY KEY (sessao_id, ordem)
);
CREATE INDEX ON sessoes (aluno, feito_em DESC);
CREATE INDEX ON cargas (exercicio);
```
- Exercício sem carga (ex.: peso corporal) = não enviado. Carga 0 é válida.
- Ex.: análise `SELECT s.feito_em, c.carga_kg FROM cargas c JOIN sessoes s ON s.id=c.sessao_id WHERE s.aluno='vinicius' AND c.exercicio='Supino Reto com Barra' ORDER BY 1;`

## 4. API
**GET `/api/estado?aluno=vinicius`** → 200
```json
{ "ultimo": { "treinoId": "B", "feitoEm": "2026-11-10T21:03:00Z" } | null,
  "cargas": { "B": { "Supino Reto com Barra": 80 }, "A": {...} } }
```
- `cargas[treinoId][exercicio]` = carga da **última sessão daquele treino** (`DISTINCT ON (treino_id)`).
- O próximo treino é calculado no cliente, porque a lista de ids vem do `treinos.ts` (o servidor não conhece o bloco).
- Exercício novo num treino, sem histórico: usa a última carga do **mesmo nome em qualquer treino** (`fallback` no payload: `{ "porExercicio": {...} }`). Se não houver nenhuma, o campo fica vazio.

**POST `/api/sessao`** body:
```json
{ "aluno":"vinicius","treinoId":"B","titulo":"Treino B — Terça","clienteId":"<uuid>",
  "cargas":[{"exercicio":"Puxada Alta Pronada","cargaKg":60}] }
```
- Validação: aluno na whitelist, `treinoId` `/^[A-Z]$/`, ≤ 20 cargas, `exercicio` com até 80 caracteres, kg entre 0 e 999.
- Uma transação (`sql.transaction`). Se o `clienteId` se repetir, retorna 200 com a sessão existente (idempotente: um 2º clique não duplica o registro).
- Erros: 400 validação · 405 método · 500 genérico, sem vazar mensagem do driver.

## 5. Front: comportamento
| Situação | Comportamento |
|---|---|
| Abrir página | GET estado → seleção = `proximo(ids, ultimo.treinoId)`; sem histórico = `ids[0]` |
| Valor inicial de carga | rascunho local > última carga do treino > fallback por nome > vazio |
| −/+ | ±1 kg, mín. 0; o campo aceita digitação (`inputmode="decimal"`, vírgula vira ponto) |
| Cada ajuste | grava no rascunho `treino:<aluno>:<treinoId>` |
| "Todos" | mostra todos os cards **sem** −/+ e sem Feito (modo leitura) |
| Feito | desabilita botão → POST → ok: limpa rascunho, faixa "Treino B registrado", seleciona o próximo e rola ao topo · erro: mantém rascunho e mostra "Tentar de novo" (mesmo `clienteId`) |
| API fora do ar no load | usa rascunho + `localStorage` do último treino conhecido, com aviso discreto "offline" |
| Troca manual de treino | permitida (ex.: pular dia); o Feito registra o treino exibido |

## 6. Layout mobile (diretriz para o frontend-design)
- Card do exercício (≤ 640 px): linha 1 com GIF de 96 px à esquerda, nome em destaque e músculos abaixo. Linha 2 com 3 "pílulas": `4 séries` · `10-8-6-6` · `2'30"`. Linha 3 com a técnica em texto corrido, sem truncar. Linha 4 com a CargaControle de largura total e alvos de toque ≥ 44 px.
- Seletor *sticky* (fica fixo no topo ao rolar), com rolagem horizontal se não couber, e o dia atual destacado.
- "Feito" *sticky* no rodapé do card ativo, largura total.
- Desktop (> 640 px): os mesmos cards em grade de 2 colunas. A tabela antiga é removida (um componente só).
- Manter a identidade atual (cores e fontes do `index.css`), apenas refinada.

## 7. Infra e segurança
- Neon: criar projeto via Composio. Conferir slug com `composio search "neon create project"`. Se não houver slug de criação, pedir para você criar no console e me passar a connection string.
- `DATABASE_URL`: no `.env` local (o repo é **público**, então o `.env` fica no `.gitignore`) e como env var na Vercel (Production + Preview), via Composio `VERCEL_*` ou CLI. Nunca aparece em log.
- `vercel.json`: o rewrite passa a excluir `/api` → `"source": "/((?!api/).*)"`.
- Dev local: `vercel dev` (sobe front e funções) ou proxy do Vite para `/api`; decidir na implementação.
- Sem login (risco aceito): quem tiver a URL consegue gravar. Mitigação: validação estrita, CHECK no banco e idempotência. Evolução possível: um PIN simples guardado no celular.
- Deps: `@neondatabase/serverless`, `@vercel/node` (tipos). Custo: R$ 0 (free tier Neon e Vercel Hobby).

## 8. Plano de implementação
- [x] Criar banco Neon e rodar `db/schema.sql` (decisão: banco `treino` dentro do projeto `vinnai`, role própria `treino_app`, em vez de projeto novo, por custo no plano Launch)
- [x] `DATABASE_URL` no `.env` local e na Vercel
- [x] `api/_db`, `_validar`, `estado`, `sessao` e ajuste do `vercel.json`
- [x] `lib/` (api, rascunho, proximoTreino) e `hooks/useTreinoDoDia`
- [x] Componentes novos e `PaginaTreino`; Karla e Vinicius passam a usá-lo
- [x] Layout mobile com `/frontend-design:frontend-design`
- [x] typecheck + build; teste headless em viewport 390 px (seletor, −/+, Feito, recarregar)
- [ ] Commit; push para `main` **após OK** (produção)
- [x] Atualizar o `CLAUDE.md` (api/, banco, `npm run` dev com funções)

## 9. Riscos
| Risco | Mitigação |
|---|---|
| Composio sem slug para criar projeto Neon | criação manual no console (2 min) |
| Renomear exercício quebra o histórico | nome = chave; ao renomear, rodar um `UPDATE cargas SET exercicio=...` |
| Rewrite engolindo `/api` | regex com exclusão + teste em preview |
| Internet ruim na academia | rascunho local + retry idempotente |
