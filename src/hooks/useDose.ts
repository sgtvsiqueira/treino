import { useCallback, useEffect, useState } from 'react'
import { buscarDose, marcarDose } from '../lib/api'

export type EstadoDose = 'carregando' | 'pronto' | 'enviando' | 'erro'

export function useDose() {
  const [ultima, setUltima] = useState<string | null>(null)
  const [estado, setEstado] = useState<EstadoDose>('carregando')

  useEffect(() => {
    buscarDose()
      .then((r) => {
        setUltima(r.ultima)
        setEstado('pronto')
      })
      .catch(() => setEstado('erro'))
  }, [])

  const marcar = useCallback((quando: 'hoje' | 'ontem') => {
    setEstado('enviando')
    marcarDose(quando)
      .then((r) => {
        setUltima(r.ultima)
        setEstado('pronto')
      })
      .catch(() => setEstado('erro'))
  }, [])

  return { ultima, estado, marcar }
}
