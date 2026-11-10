// Conversão entre o texto digitado (vírgula decimal) e o número em kg.
export const parseCarga = (texto: string): number | null => {
  const t = texto.trim().replace(',', '.')
  if (t === '' || t === '.') return null
  const n = Number(t)
  return Number.isFinite(n) && n >= 0 && n <= 999 ? Math.round(n * 10) / 10 : null
}

export const formatarCarga = (n: number): string => String(n).replace('.', ',')

export const textoCargaValido = (texto: string): boolean => /^\d{0,3}([.,]\d?)?$/.test(texto)

export const passoCarga = (texto: string, delta: number): string =>
  formatarCarga(Math.min(999, Math.max(0, Math.round(((parseCarga(texto) ?? 0) + delta) * 10) / 10)))
