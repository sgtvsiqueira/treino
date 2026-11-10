import { TODOS } from '../hooks/useTreinoDoDia'

interface Props {
  ids: readonly string[]
  selecao: string
  proximo: string
  onSelecionar: (id: string) => void
}

export default function SeletorTreino({ ids, selecao, proximo, onSelecionar }: Props) {
  const opcoes = [...ids, TODOS]
  return (
    <nav className="seletor" aria-label="Escolher treino">
      <div className="seletor-trilho">
        {opcoes.map((id) => {
          const ehTodos = id === TODOS
          return (
            <button
              key={id}
              type="button"
              className={`seletor-op${ehTodos ? ' seletor-todos' : ''}`}
              aria-pressed={selecao === id}
              title={id === proximo ? `Treino ${id}: é o de hoje` : undefined}
              onClick={() => onSelecionar(id)}
            >
              {ehTodos ? 'Todos' : id}
              {id === proximo && <span className="seletor-hoje" aria-label="(hoje)" />}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
