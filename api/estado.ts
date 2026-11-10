import type { VercelRequest, VercelResponse } from '@vercel/node'
import { conectar } from './_db.js'
import { validarAluno } from './_validar.js'

type Linha = Record<string, unknown>

const agrupar = (linhas: Linha[]): Record<string, Record<string, number>> =>
  linhas.reduce<Record<string, Record<string, number>>>((acc, l) => {
    const t = String(l.treino_id)
    return { ...acc, [t]: { ...(acc[t] ?? {}), [String(l.exercicio)]: Number(l.carga_kg) } }
  }, {})

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ erro: 'metodo' })
  const aluno = validarAluno(req.query.aluno)
  if (!aluno) return res.status(400).json({ erro: 'aluno' })

  try {
    const sql = conectar()
    const [ultimo, porTreino, porExercicio] = await Promise.all([
      sql`SELECT treino_id, feito_em FROM sessoes WHERE aluno = ${aluno}
          ORDER BY feito_em DESC LIMIT 1`,
      sql`WITH ult AS (
            SELECT DISTINCT ON (treino_id) id, treino_id FROM sessoes
            WHERE aluno = ${aluno} ORDER BY treino_id, feito_em DESC)
          SELECT ult.treino_id, c.exercicio, c.carga_kg
          FROM ult JOIN cargas c ON c.sessao_id = ult.id`,
      sql`SELECT DISTINCT ON (c.exercicio) c.exercicio, c.carga_kg
          FROM cargas c JOIN sessoes s ON s.id = c.sessao_id
          WHERE s.aluno = ${aluno} ORDER BY c.exercicio, s.feito_em DESC`,
    ])

    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json({
      ultimo: ultimo[0]
        ? { treinoId: String(ultimo[0].treino_id), feitoEm: new Date(String(ultimo[0].feito_em)).toISOString() }
        : null,
      cargas: agrupar(porTreino),
      porExercicio: Object.fromEntries(porExercicio.map((l) => [String(l.exercicio), Number(l.carga_kg)])),
    })
  } catch {
    console.error('estado: falha ao consultar o banco')
    return res.status(500).json({ erro: 'interno' })
  }
}
