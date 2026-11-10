export interface Exercicio {
  imgSrc: string
  imgAlt: string
  musculos: string
  exercicio: string
  series: number
  repeticoes: string
  intervalo: string
  tecnica: string
}

export interface Treino {
  id: string
  titulo: string
  subtitulo: string
  exercicios: Exercicio[]
}

export type Aluno = 'karla' | 'vinicius'

export interface EstadoAluno {
  ultimo: { treinoId: string; feitoEm: string } | null
  cargas: Record<string, Record<string, number>>
  porExercicio: Record<string, number>
}

export interface SessaoPayload {
  aluno: Aluno
  treinoId: string
  titulo: string
  clienteId: string
  cargas: { exercicio: string; cargaKg: number }[]
}
