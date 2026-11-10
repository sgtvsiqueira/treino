export const proximoTreino = (ids: readonly string[], ultimoId: string | null | undefined): string => {
  if (ids.length === 0) return ''
  const i = ultimoId ? ids.indexOf(ultimoId) : -1
  return i === -1 ? ids[0] : ids[(i + 1) % ids.length]
}
