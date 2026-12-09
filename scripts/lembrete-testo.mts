// Roda pelo cron da VPS às 09:00 e 20:00 (Brasília). Só manda WhatsApp se a dose estiver pendente.
// Uso: node --env-file=.env scripts/lembrete-testo.mts [--teste]
import { execFileSync } from 'node:child_process'
import { neon } from '@neondatabase/serverless'
import { formatarDia, hojeEmBrasilia, statusDose } from '../src/lib/proximaDose.ts'

const URL_PAGINA = 'https://treinokarla.vercel.app/vinicius'
const ENVIAR = `${process.env.HOME}/scripts/whatsapp-send.sh`
const teste = process.argv.includes('--teste')

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL ausente')

const [linha] = await neon(url)`
  SELECT to_char(max(tomado_em), 'YYYY-MM-DD') AS ultima
  FROM doses WHERE aluno = 'vinicius' AND remedio = 'testo'`
const ultima = linha?.ultima ? String(linha.ultima) : null
const hoje = hojeEmBrasilia()
const s = ultima ? statusDose(ultima, hoje) : null

if (s && s.situacao === 'em-dia') {
  console.log(`${hoje}: em dia (última ${ultima}, próxima ${s.proxima})`)
} else {
  const texto = !s
    ? `Testo: nenhuma dose registrada. Marque em ${URL_PAGINA}`
    : s.situacao === 'hoje'
      ? `Hoje é dia de Testo. Depois de tomar, marque "Tomei": ${URL_PAGINA}`
      : `Testo atrasado ${s.diasAtraso} ${s.diasAtraso === 1 ? 'dia' : 'dias'} (era ${formatarDia(s.proxima)}). Tome e marque "Tomei": ${URL_PAGINA}`
  if (teste) {
    console.log(`[teste] mandaria: ${texto}`)
  } else {
    execFileSync(ENVIAR, ['texto', texto], { stdio: 'inherit' })
    console.log(`${hoje}: enviado`)
  }
}
