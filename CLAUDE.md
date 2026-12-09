# CLAUDE.md

## Comandos

```bash
npm run dev       # servidor local em http://localhost:5173 (repassa /api para a porta 3000)
npm run dev:api   # funções da Vercel (api/) na porta 3000 via `vercel dev`; lê DATABASE_URL do .env
npm run build     # gera dist/ para produção
npm run preview   # serve o dist/ localmente
```

Deploy: automático via Vercel ao fazer push para `main`.

## Arquitetura

React 18 + Vite + TypeScript. Projeto "treino": um site com uma página por aluno.
Roteamento simples por `window.location.pathname` em `App.tsx` (`/` = Karla, `/vinicius` = Vinicius);
`vercel.json` reescreve todas as rotas (exceto `/api/`) para `index.html`.

Registro de cargas: cada página mostra o treino do dia (seletor A–F + Todos), carga −/+ por exercício
e botão "Feito", que grava a sessão no Neon (projeto `vinnai`, banco `treino`, role `treino_app`).
`DATABASE_URL` fica no `.env` local (repo público, nunca commitar) e na Vercel (Production + Preview).
Design: `claudedocs/04 - 2026-11-10-registro-cargas-design.md`. DDL: `db/schema.sql`.

Lembrete do Testo (só /vinicius): faixa `LembreteDose` no topo, botão "Tomei"/"foi ontem" grava em `doses` via `api/dose.ts`.
Dias fixos seg e qui; dose até 1 dia antes/depois cobre o dia (`src/lib/proximaDose.ts`).
WhatsApp: `scripts/lembrete-testo.mts` no crontab da VPS às 08:00 e 19:00 (Manaus = 09:00 e 20:00 Brasília), só envia se pendente. Log em `~/logs/lembrete-testo.log`.

Lembrete do Testo (só /vinicius): faixa `LembreteDose` no topo, botão "Tomei"/"foi ontem" grava em `doses` via `api/dose.ts`.
Dias fixos seg e qui; dose até 1 dia antes/depois cobre o dia (`src/lib/proximaDose.ts`).
WhatsApp: `scripts/lembrete-testo.mts` no crontab da VPS às 08:00 e 19:00 (Manaus = 09:00 e 20:00 Brasília), só envia se pendente. Log em `~/logs/lembrete-testo.log`.

```
api/                          # Vercel Functions: estado.ts (GET), sessao.ts (POST), _db, _validar
db/schema.sql                 # tabelas sessoes e cargas
src/
  data/types.ts               # Exercicio, Treino, Aluno, EstadoAluno, SessaoPayload
  data/karla/treinos.ts       # treinos da Karla
  data/karla/gifs.ts          # catálogo de GIFs
  data/vinicius/treinos.ts    # treinos do Vinicius (vazio por enquanto)
  pages/Karla.tsx             # header, legenda, cards e rodapé da Karla
  pages/Vinicius.tsx          # página do Vinicius
  components/PaginaTreino.tsx # seletor + card do treino + Feito (comum às páginas)
  components/TreinoCard.tsx   # card de um treino (lista de ExercicioItem)
  components/ExercicioItem.tsx, CargaControle.tsx, SeletorTreino.tsx, BotaoFeito.tsx
  hooks/useTreinoDoDia.ts     # estado remoto + rascunho local + seleção + envio
  lib/                        # api, rascunho (localStorage), carga, proximoTreino
  App.tsx                     # menu Karla | Vinicius + escolha da página
  main.tsx, index.css
```

Novo aluno: criar `src/data/<nome>/treinos.ts`, `src/pages/<Nome>.tsx` (usando `<PaginaTreino aluno=... />`),
adicionar em `paginas` no `App.tsx` e incluir o nome no tipo `Aluno`, em `ALUNOS` (`api/_validar.ts`) e no CHECK de `db/schema.sql`.
Renomear exercício quebra o histórico (o nome é a chave): rodar `UPDATE cargas SET exercicio = ...` no Neon.

### Estrutura de dados (`types.ts`)

```ts
interface Exercicio {
  imgSrc: string   // URL de GIF animado (fitnessprogramer.com)
  imgAlt: string
  musculos: string
  exercicio: string
  series: number
  repeticoes: string  // ex: '12-10-8-6'
  intervalo: string
  tecnica: string
}

interface Treino {
  id: string        // 'A' | 'B' | 'C' | 'D' | 'E'
  titulo: string
  subtitulo: string
  exercicios: Exercicio[]
}
```

## Contexto do Projeto

Ficha de treino da aluna Karla Terra. Programa de Periodização de Glúteos com 5 dias/semana (A–E).

Treinos ficam em `Treinos/Karla/treino-DD-MM-YYYY.md` (um arquivo por bloco).
O app React exibe sempre o bloco atual definido em `src/data/karla/treinos.ts`.
Treinos do Vinicius: `Treinos/Vinicius/` e `src/data/vinicius/treinos.ts`.

## Preferências e Fluxo de Trabalho

- Novo treino: criar `.md` em `Treinos/<Aluno>/` → atualizar `src/data/<aluno>/treinos.ts` → build → push para `main`
- Exercícios variam a cada bloco para evitar adaptação, mantendo o foco em glúteos 4x/semana
- Upper body apenas 1x/semana (Treino A)
- Sistema de pirâmide crescente: mais reps com menos peso → menos reps com mais peso por série
- Deload na semana 9 de cada bloco (−50% volume, −20–30% carga)
- Sem arquivos HTML de treino — usar apenas `.md` + React/TypeScript
- GIFs vêm de `fitnessprogramer.com` ou `inspireusafoundation.org`
- O app exibe cópias leves (WebP 260px em `public/gifs/`, ~80% menores). GIF novo no catálogo: rodar `npm run gifs` antes do build (sem a cópia, o app cai no link original, que é lento)

## Índice do repositório

Para visão geral do projeto (estrutura, módulos, rotas), ler `PROJECT_INDEX.md` antes de explorar os arquivos.
