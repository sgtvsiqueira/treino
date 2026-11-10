import type { Aluno, EstadoAluno } from '../data/types'
import { gravarJson, lerJson, remover } from './armazenamento'

export interface Rascunho {
  clienteId?: string
  cargas: Record<string, string>
}

const VAZIO: Rascunho = { cargas: {} }
const chaveRascunho = (aluno: Aluno, treinoId: string) => `treino:${aluno}:${treinoId}`
const chaveEstado = (aluno: Aluno) => `treino:${aluno}:estado`

export const lerRascunho = (aluno: Aluno, treinoId: string): Rascunho =>
  lerJson<Rascunho>(chaveRascunho(aluno, treinoId)) ?? VAZIO

export const gravarRascunho = (aluno: Aluno, treinoId: string, r: Rascunho): void =>
  gravarJson(chaveRascunho(aluno, treinoId), r)

export const limparRascunho = (aluno: Aluno, treinoId: string): void => remover(chaveRascunho(aluno, treinoId))

export const lerEstadoLocal = (aluno: Aluno): EstadoAluno | null => lerJson<EstadoAluno>(chaveEstado(aluno))

export const gravarEstadoLocal = (aluno: Aluno, e: EstadoAluno): void => gravarJson(chaveEstado(aluno), e)
