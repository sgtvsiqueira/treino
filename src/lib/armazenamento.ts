// localStorage pode falhar (aba anônima, bloqueio): toda leitura/escrita é protegida.
export const lerJson = <T,>(chave: string): T | null => {
  try {
    const bruto = localStorage.getItem(chave)
    return bruto ? (JSON.parse(bruto) as T) : null
  } catch {
    return null
  }
}

export const gravarJson = (chave: string, valor: unknown): void => {
  try {
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    /* sem armazenamento local: segue só em memória */
  }
}

export const remover = (chave: string): void => {
  try {
    localStorage.removeItem(chave)
  } catch {
    /* idem */
  }
}
