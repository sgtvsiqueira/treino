import { formatarCarga, passoCarga, textoCargaValido } from '../lib/carga'

interface Props {
  exercicio: string
  valor: string
  anterior?: number
  onMudar: (texto: string) => void
}

export default function CargaControle({ exercicio, valor, anterior, onMudar }: Props) {
  const idCampo = `carga-${exercicio.replace(/\W+/g, '-')}`
  return (
    <div className="carga">
      <div className="carga-linha">
        <button type="button" className="carga-btn" aria-label={`Diminuir 1 kg em ${exercicio}`} onClick={() => onMudar(passoCarga(valor, -1))}>
          −
        </button>
        <label className="carga-campo" htmlFor={idCampo}>
          <input
            id={idCampo}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={valor}
            aria-label={`Carga em kg de ${exercicio}`}
            onChange={(e) => textoCargaValido(e.target.value) && onMudar(e.target.value)}
          />
          <span className="carga-un">kg</span>
        </label>
        <button type="button" className="carga-btn" aria-label={`Aumentar 1 kg em ${exercicio}`} onClick={() => onMudar(passoCarga(valor, 1))}>
          +
        </button>
      </div>
      <p className="carga-dica">{anterior === undefined ? 'Sem registro anterior' : `Última vez: ${formatarCarga(anterior)} kg`}</p>
    </div>
  )
}
