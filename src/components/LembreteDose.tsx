import { useDose } from '../hooks/useDose'
import { formatarDia, hojeEmBrasilia, statusDose } from '../lib/proximaDose'

const titulo = (situacao: string, proxima: string, atraso: number) =>
  situacao === 'hoje'
    ? 'Hoje é dia de Testo'
    : situacao === 'atrasada'
      ? `Testo atrasado ${atraso} ${atraso === 1 ? 'dia' : 'dias'} (era ${formatarDia(proxima)})`
      : `Testo: próxima dose ${formatarDia(proxima)}`

export default function LembreteDose() {
  const { ultima, estado, marcar } = useDose()
  if (estado === 'carregando') return null
  if (!ultima && estado === 'erro') return null

  const hoje = hojeEmBrasilia()
  const s = ultima ? statusDose(ultima, hoje) : null
  const pendente = !s || s.situacao !== 'em-dia'
  const tomouHoje = ultima === hoje

  return (
    <div className={`dose ${pendente ? 'dose-alerta' : 'dose-ok'}`} role="status">
      <div className="dose-texto">
        <strong>{s ? titulo(s.situacao, s.proxima, s.diasAtraso) : 'Testo: nenhuma dose registrada'}</strong>
        {ultima && <span>Última: {formatarDia(ultima)}</span>}
        {estado === 'erro' && <span className="dose-erro">Não foi possível registrar. Tente de novo.</span>}
      </div>
      {!tomouHoje && (
        <div className="dose-acoes">
          <button type="button" className="dose-btn" disabled={estado === 'enviando'} onClick={() => marcar('hoje')}>
            {estado === 'enviando' ? 'Registrando…' : 'Tomei'}
          </button>
          <button type="button" className="dose-link" disabled={estado === 'enviando'} onClick={() => marcar('ontem')}>
            foi ontem
          </button>
        </div>
      )}
    </div>
  )
}
