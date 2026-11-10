import type { ReactNode } from 'react'
import type { Exercicio } from '../data/types'
import { localGifPath } from '../data/localGif'

interface Props {
  ex: Exercicio
  children?: ReactNode
}

export default function ExercicioItem({ ex, children }: Props) {
  return (
    <li className="ex">
      <div className="ex-topo">
        <img
          className="ex-img"
          src={localGifPath(ex.imgSrc)}
          alt={ex.imgAlt}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            if (e.currentTarget.src !== ex.imgSrc) e.currentTarget.src = ex.imgSrc
          }}
        />
        <div className="ex-nome">
          <h3>{ex.exercicio}</h3>
          <p className="ex-musculos">{ex.musculos}</p>
        </div>
      </div>
      <dl className="ex-pilulas">
        <div><dt>séries</dt><dd>{ex.series}</dd></div>
        <div><dt>reps</dt><dd>{ex.repeticoes}</dd></div>
        <div><dt>descanso</dt><dd>{ex.intervalo}</dd></div>
      </dl>
      <p className="ex-tecnica">{ex.tecnica}</p>
      {children}
    </li>
  )
}
