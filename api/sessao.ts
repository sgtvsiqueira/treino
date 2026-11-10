import type { VercelRequest, VercelResponse } from '@vercel/node'
import { conectar } from './_db.js'
import { validarSessao } from './_validar.js'

const lerCorpo = (req: VercelRequest): unknown => {
  if (typeof req.body !== 'string') return req.body
  try {
    return JSON.parse(req.body)
  } catch {
    return null
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'metodo' })
  const s = validarSessao(lerCorpo(req))
  if (!s) return res.status(400).json({ erro: 'validacao' })

  const itens = JSON.stringify(s.cargas.map((c, i) => ({ ordem: i + 1, exercicio: c.exercicio, carga: c.cargaKg })))

  try {
    const sql = conectar()
    // Um comando só (atômico): grava a sessão e as cargas; se o clienteId já existe, não faz nada.
    await sql`
      WITH nova AS (
        INSERT INTO sessoes (aluno, treino_id, titulo, cliente_id)
        VALUES (${s.aluno}, ${s.treinoId}, ${s.titulo}, ${s.clienteId})
        ON CONFLICT (cliente_id) DO NOTHING
        RETURNING id)
      INSERT INTO cargas (sessao_id, ordem, exercicio, carga_kg)
      SELECT nova.id, x.ordem, x.exercicio, x.carga
      FROM nova, jsonb_to_recordset(${itens}::jsonb) AS x(ordem smallint, exercicio text, carga numeric)`
    const [linha] = await sql`SELECT id, feito_em FROM sessoes WHERE cliente_id = ${s.clienteId}`
    return res.status(200).json({
      ok: true,
      sessaoId: Number(linha.id),
      feitoEm: new Date(String(linha.feito_em)).toISOString(),
    })
  } catch {
    console.error('sessao: falha ao gravar no banco')
    return res.status(500).json({ erro: 'interno' })
  }
}
