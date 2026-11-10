export const ALUNOS = ['karla', 'vinicius'] as const
export type Aluno = (typeof ALUNOS)[number]

export interface CargaEntrada {
  exercicio: string
  cargaKg: number
}

export interface SessaoEntrada {
  aluno: Aluno
  treinoId: string
  titulo: string
  clienteId: string
  cargas: CargaEntrada[]
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const TREINO = /^[A-Z]$/

export const validarAluno = (v: unknown): Aluno | null =>
  typeof v === 'string' && (ALUNOS as readonly string[]).includes(v) ? (v as Aluno) : null

const textoOk = (v: unknown, max: number): v is string =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= max

const cargaOk = (c: unknown): c is CargaEntrada => {
  if (typeof c !== 'object' || c === null) return false
  const { exercicio, cargaKg } = c as Record<string, unknown>
  return (
    textoOk(exercicio, 80) &&
    typeof cargaKg === 'number' &&
    Number.isFinite(cargaKg) &&
    cargaKg >= 0 &&
    cargaKg <= 999
  )
}

export const validarSessao = (body: unknown): SessaoEntrada | null => {
  if (typeof body !== 'object' || body === null) return null
  const b = body as Record<string, unknown>
  const aluno = validarAluno(b.aluno)
  if (!aluno) return null
  if (typeof b.treinoId !== 'string' || !TREINO.test(b.treinoId)) return null
  if (!textoOk(b.titulo, 120)) return null
  if (typeof b.clienteId !== 'string' || !UUID.test(b.clienteId)) return null
  if (!Array.isArray(b.cargas) || b.cargas.length > 20 || !b.cargas.every(cargaOk)) return null
  const nomes = b.cargas.map((c) => c.exercicio)
  if (new Set(nomes).size !== nomes.length) return null
  return {
    aluno,
    treinoId: b.treinoId,
    titulo: b.titulo.trim(),
    clienteId: b.clienteId.toLowerCase(),
    cargas: b.cargas.map((c) => ({ exercicio: c.exercicio.trim(), cargaKg: Math.round(c.cargaKg * 10) / 10 })),
  }
}
