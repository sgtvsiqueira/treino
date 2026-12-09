import type { VercelRequest, VercelResponse } from '@vercel/node'
import { conectar } from './_db.js'

const ALUNO = 'vinicius'
const REMEDIO = 'testo'

const lerCorpo = (req: VercelRequest): Record<string, unknown> => {
  const b: unknown = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body) } catch { return null } })() : req.body
  return typeof b === 'object' && b !== null ? (b as Record<string, unknown>) : {}
}

const comoTexto = (v: unknown): string | null =>
  v ? (v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10)) : null

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ erro: 'metodo' })

  const quando = req.method === 'POST' ? lerCorpo(req).quando : null
  if (req.method === 'POST' && quando !== 'hoje' && quando !== 'ontem') return res.status(400).json({ erro: 'quando' })
  const recuo = quando === 'ontem' ? 1 : 0

  try {
    const sql = conectar()
    if (req.method === 'POST') {
      // A data vem do servidor (dia de Brasília), nunca do cliente.
      await sql`
        INSERT INTO doses (aluno, remedio, tomado_em)
        VALUES (${ALUNO}, ${REMEDIO}, (now() AT TIME ZONE 'America/Sao_Paulo')::date - ${recuo}::int)
        ON CONFLICT DO NOTHING`
    }
    const [linha] = await sql`
      SELECT to_char(max(tomado_em), 'YYYY-MM-DD') AS ultima
      FROM doses WHERE aluno = ${ALUNO} AND remedio = ${REMEDIO}`
    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json({ ultima: comoTexto(linha?.ultima) })
  } catch {
    console.error('dose: falha no banco')
    return res.status(500).json({ erro: 'interno' })
  }
}
