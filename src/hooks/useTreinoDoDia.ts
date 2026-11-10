import { useCallback, useEffect, useRef, useState } from 'react'
import type { Aluno, EstadoAluno, Treino } from '../data/types'
import { buscarEstado, postarSessao } from '../lib/api'
import { formatarCarga, parseCarga } from '../lib/carga'
import { estadoAposFeito } from '../lib/estadoAposFeito'
import { novoId } from '../lib/novoId'
import { proximoTreino } from '../lib/proximoTreino'
import {
  gravarEstadoLocal,
  gravarRascunho,
  lerEstadoLocal,
  lerRascunho,
  limparRascunho,
  type Rascunho,
} from '../lib/rascunho'

export const TODOS = 'todos'
export type Conexao = 'carregando' | 'online' | 'offline'
export type Envio = 'parado' | 'enviando' | 'erro'

export function useTreinoDoDia(aluno: Aluno, treinos: readonly Treino[]) {
  const ids = treinos.map((t) => t.id)
  const [estado, setEstado] = useState<EstadoAluno | null>(() => lerEstadoLocal(aluno))
  const [conexao, setConexao] = useState<Conexao>('carregando')
  const [selecao, setSelecaoInterna] = useState<string>(() => proximoTreino(ids, lerEstadoLocal(aluno)?.ultimo?.treinoId))
  const [rascunhos, setRascunhos] = useState<Record<string, Rascunho>>({})
  const [envio, setEnvio] = useState<Envio>('parado')
  const [aviso, setAviso] = useState<string | null>(null)
  const escolhaManual = useRef(false)

  useEffect(() => {
    let ativo = true
    buscarEstado(aluno)
      .then((e) => {
        if (!ativo) return
        setEstado(e)
        gravarEstadoLocal(aluno, e)
        setConexao('online')
        if (!escolhaManual.current) setSelecaoInterna(proximoTreino(ids, e.ultimo?.treinoId))
      })
      .catch(() => ativo && setConexao('offline'))
    return () => {
      ativo = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aluno])

  const rascunhoDe = useCallback(
    (treinoId: string): Rascunho => rascunhos[treinoId] ?? lerRascunho(aluno, treinoId),
    [rascunhos, aluno],
  )

  const salvarRascunho = (treinoId: string, r: Rascunho) => {
    gravarRascunho(aluno, treinoId, r)
    setRascunhos((atual) => ({ ...atual, [treinoId]: r }))
  }

  const cargaAnterior = (treinoId: string, exercicio: string): number | undefined =>
    estado?.cargas[treinoId]?.[exercicio] ?? estado?.porExercicio[exercicio]

  const valorCarga = (treinoId: string, exercicio: string): string => {
    const doRascunho = rascunhoDe(treinoId).cargas[exercicio]
    if (doRascunho !== undefined) return doRascunho
    const anterior = cargaAnterior(treinoId, exercicio)
    return anterior === undefined ? '' : formatarCarga(anterior)
  }

  const ajustarCarga = (treinoId: string, exercicio: string, texto: string) => {
    const r = rascunhoDe(treinoId)
    salvarRascunho(treinoId, { ...r, cargas: { ...r.cargas, [exercicio]: texto } })
  }

  const selecionar = (id: string) => {
    escolhaManual.current = true
    setAviso(null)
    setEnvio('parado')
    setSelecaoInterna(id)
  }

  const concluir = async () => {
    const treino = treinos.find((t) => t.id === selecao)
    if (!treino || envio === 'enviando') return
    const r = rascunhoDe(treino.id)
    const clienteId = r.clienteId ?? novoId()
    salvarRascunho(treino.id, { ...r, clienteId })
    const cargas = treino.exercicios.flatMap((ex) => {
      const kg = parseCarga(valorCarga(treino.id, ex.exercicio))
      return kg === null ? [] : [{ exercicio: ex.exercicio, cargaKg: kg }]
    })

    setEnvio('enviando')
    setAviso(null)
    try {
      const { feitoEm } = await postarSessao({ aluno, treinoId: treino.id, titulo: treino.titulo, clienteId, cargas })
      const novo = estadoAposFeito(estado, treino.id, feitoEm, cargas)
      limparRascunho(aluno, treino.id)
      setRascunhos((atual) => Object.fromEntries(Object.entries(atual).filter(([k]) => k !== treino.id)))
      setEstado(novo)
      gravarEstadoLocal(aluno, novo)
      setConexao('online')
      setEnvio('parado')
      const proximo = proximoTreino(ids, treino.id)
      setSelecaoInterna(proximo)
      setAviso(`Treino ${treino.id} registrado. Próximo: treino ${proximo}.`)
    } catch {
      setEnvio('erro')
    }
  }

  return {
    selecao,
    selecionar,
    proximo: proximoTreino(ids, estado?.ultimo?.treinoId),
    conexao,
    envio,
    aviso,
    valorCarga,
    cargaAnterior,
    ajustarCarga,
    concluir,
  }
}
