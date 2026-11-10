import type { EstadoAluno } from '../data/types'

const VAZIO: EstadoAluno = { ultimo: null, cargas: {}, porExercicio: {} }

// Atualiza o estado conhecido localmente após um "Feito" bem-sucedido (sem precisar recarregar).
export const estadoAposFeito = (
  atual: EstadoAluno | null,
  treinoId: string,
  feitoEm: string,
  cargas: { exercicio: string; cargaKg: number }[],
): EstadoAluno => {
  const base = atual ?? VAZIO
  const doTreino = Object.fromEntries(cargas.map((c) => [c.exercicio, c.cargaKg]))
  return {
    ultimo: { treinoId, feitoEm },
    cargas: { ...base.cargas, [treinoId]: doTreino },
    porExercicio: { ...base.porExercicio, ...doTreino },
  }
}
