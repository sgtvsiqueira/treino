import type { Envio } from '../hooks/useTreinoDoDia'

interface Props {
  treinoId: string
  envio: Envio
  onFeito: () => void
}

const rotulo = (envio: Envio, id: string) =>
  envio === 'enviando' ? 'Registrando…' : envio === 'erro' ? 'Tentar de novo' : `Feito: treino ${id}`

export default function BotaoFeito({ treinoId, envio, onFeito }: Props) {
  return (
    <div className="feito-barra">
      {envio === 'erro' && (
        <p className="feito-erro" role="alert">
          Não foi possível registrar. Suas cargas continuam salvas neste aparelho.
        </p>
      )}
      <button type="button" className="feito-btn" disabled={envio === 'enviando'} onClick={onFeito}>
        {rotulo(envio, treinoId)}
      </button>
    </div>
  )
}
