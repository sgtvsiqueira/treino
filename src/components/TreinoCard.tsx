import type { ReactNode } from 'react'
import type { Exercicio, Treino } from '../data/types'
import ExercicioItem from './ExercicioItem'

interface Props {
  treino: Treino
  controle?: (ex: Exercicio) => ReactNode
  rodape?: ReactNode
}

export default function TreinoCard({ treino, controle, rodape }: Props) {
  return (
    <section className="treino-card" aria-labelledby={`treino-${treino.id}`}>
      <header className="card-header">
        <div className="treino-badge">{treino.id}</div>
        <div>
          <h2 id={`treino-${treino.id}`} className="card-title-main">{treino.titulo}</h2>
          <div className="card-title-sub">{treino.subtitulo}</div>
        </div>
      </header>
      <ul className="ex-lista">
        {treino.exercicios.map((ex) => (
          <ExercicioItem key={ex.exercicio} ex={ex}>
            {controle?.(ex)}
          </ExercicioItem>
        ))}
      </ul>
      {rodape}
    </section>
  )
}
