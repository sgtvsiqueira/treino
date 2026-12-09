// Datas no formato 'YYYY-MM-DD' (dia civil de Brasília), calculadas em UTC para evitar fuso.
export const DIAS_DOSE = [1, 4] as const // segunda e quinta

export type SituacaoDose = 'em-dia' | 'hoje' | 'atrasada'

export interface StatusDose {
  proxima: string
  situacao: SituacaoDose
  diasAtraso: number
}

const DIA_MS = 86_400_000

const paraMs = (data: string): number => Date.parse(`${data}T00:00:00Z`)
const paraData = (ms: number): string => new Date(ms).toISOString().slice(0, 10)

export const somarDias = (data: string, dias: number): string => paraData(paraMs(data) + dias * DIA_MS)

export const diaDaSemana = (data: string): number => new Date(paraMs(data)).getUTCDay()

export const hojeEmBrasilia = (agora: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(agora)

// Uma dose até 1 dia antes ou depois cobre o dia fixo mais próximo; a próxima dose é
// o primeiro dia fixo que começa 2 dias depois da última.
export const proximaDose = (ultima: string): string => {
  const inicio = somarDias(ultima, 2)
  const offsets = [0, 1, 2, 3, 4, 5, 6]
  const achado = offsets.find((d) => (DIAS_DOSE as readonly number[]).includes(diaDaSemana(somarDias(inicio, d))))
  return somarDias(inicio, achado ?? 0)
}

export const statusDose = (ultima: string, hoje: string): StatusDose => {
  const proxima = proximaDose(ultima)
  const diferenca = Math.round((paraMs(hoje) - paraMs(proxima)) / DIA_MS)
  const situacao: SituacaoDose = diferenca < 0 ? 'em-dia' : diferenca === 0 ? 'hoje' : 'atrasada'
  return { proxima, situacao, diasAtraso: Math.max(diferenca, 0) }
}

const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export const formatarDia = (data: string): string => `${SEMANA[diaDaSemana(data)]} ${data.slice(8, 10)}/${data.slice(5, 7)}`
