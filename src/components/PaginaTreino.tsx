import { useEffect, useRef } from 'react'
import type { Aluno, Treino } from '../data/types'
import { TODOS, useTreinoDoDia } from '../hooks/useTreinoDoDia'
import BotaoFeito from './BotaoFeito'
import CargaControle from './CargaControle'
import SeletorTreino from './SeletorTreino'
import TreinoCard from './TreinoCard'

interface Props {
  aluno: Aluno
  treinos: readonly Treino[]
}

export default function PaginaTreino({ aluno, treinos }: Props) {
  const t = useTreinoDoDia(aluno, treinos)
  const topo = useRef<HTMLDivElement>(null)
  const atual = treinos.find((tr) => tr.id === t.selecao)

  useEffect(() => {
    if (t.aviso) topo.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [t.aviso])

  return (
    <>
      <div ref={topo} className="ancora-seletor" />
      <SeletorTreino ids={treinos.map((tr) => tr.id)} selecao={t.selecao} proximo={t.proximo} onSelecionar={t.selecionar} />
      <main className="content">
        {t.conexao === 'offline' && (
          <p className="faixa faixa-offline">Sem conexão com o servidor. As cargas ficam salvas neste aparelho.</p>
        )}
        {t.aviso && (
          <p className="faixa faixa-ok" role="status">
            {t.aviso}
          </p>
        )}
        {t.selecao === TODOS || !atual ? (
          <div className="grade">
            {treinos.map((tr) => (
              <TreinoCard key={tr.id} treino={tr} />
            ))}
          </div>
        ) : (
          <TreinoCard
            key={atual.id}
            treino={atual}
            controle={(ex) => (
              <CargaControle
                exercicio={ex.exercicio}
                valor={t.valorCarga(atual.id, ex.exercicio)}
                anterior={t.cargaAnterior(atual.id, ex.exercicio)}
                onMudar={(v) => t.ajustarCarga(atual.id, ex.exercicio, v)}
              />
            )}
            rodape={<BotaoFeito treinoId={atual.id} envio={t.envio} onFeito={t.concluir} />}
          />
        )}
      </main>
    </>
  )
}
