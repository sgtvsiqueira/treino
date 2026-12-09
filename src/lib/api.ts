import type { Aluno, EstadoAluno, SessaoPayload } from '../data/types'

const TEMPO_LIMITE_MS = 8000

const comTempoLimite = async (url: string, init?: RequestInit): Promise<Response> => {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TEMPO_LIMITE_MS)
  try {
    return await fetch(url, { ...init, signal: ctrl.signal })
  } finally {
    clearTimeout(timer)
  }
}

export const buscarEstado = async (aluno: Aluno): Promise<EstadoAluno> => {
  const r = await comTempoLimite(`/api/estado?aluno=${aluno}`)
  if (!r.ok) throw new Error(`estado ${r.status}`)
  return (await r.json()) as EstadoAluno
}

export const postarSessao = async (p: SessaoPayload): Promise<{ feitoEm: string }> => {
  const r = await comTempoLimite('/api/sessao', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(p),
  })
  if (!r.ok) throw new Error(`sessao ${r.status}`)
  return (await r.json()) as { feitoEm: string }
}

export const buscarDose = async (): Promise<{ ultima: string | null }> => {
  const r = await comTempoLimite('/api/dose')
  if (!r.ok) throw new Error(`dose ${r.status}`)
  return (await r.json()) as { ultima: string | null }
}

export const marcarDose = async (quando: 'hoje' | 'ontem'): Promise<{ ultima: string | null }> => {
  const r = await comTempoLimite('/api/dose', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quando }),
  })
  if (!r.ok) throw new Error(`dose ${r.status}`)
  return (await r.json()) as { ultima: string | null }
}
