import LembreteDose from '../components/LembreteDose'
import PaginaTreino from '../components/PaginaTreino'
import { treinos } from '../data/vinicius/treinos'

export default function Vinicius() {
  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div className="prog-title">
            Plano até o Carnaval<br />
            <span>Superior 6x</span>
          </div>
          <div className="student-row">
            <div className="student-name">Vinicius Siqueira</div>
            <div className="sep">·</div>
            <div className="header-meta">Bloco 2 · Especialização Costas + Braço · 14/12 → 10/01/2027</div>
            <div className="sep">·</div>
            <div className="header-meta">Deload em curso: 07–13/12 · Próximo deload: 11–17/01 · Carnaval: 06/02</div>
          </div>
          <div className="chips">
            <span className="chip">6 dias · Seg a Sáb</span>
            <span className="chip hi">Foco: Costas + Braço</span>
            <span className="chip">Peito e ombro em manutenção</span>
            <span className="chip">A · B · C · D · E · F</span>
          </div>
        </div>
      </header>

      <LembreteDose />

      <div className="legend-bar">
        <strong>Deload 07–13/12</strong> — use estes treinos com metade das séries e 20–30% menos carga, nada até a falha. O bloco começa em 14/12.<br />
        <strong>Compostos: pirâmide 10-8-6</strong> — suba a carga a cada série, todas a 1–2 reps da falha. Âncoras: Supino Reto, Puxada Alta Pronada, Remada Curvada Linear, Militar.<br />
        <strong>Isolados: mesma carga</strong> nas séries (10–15 reps); fechou o topo da faixa em todas, suba a carga. Rest-pause na última série da Rosca Scott (C) e do Tríceps Pulley (D).<br />
        <strong>Sem. 3–4 (a partir de 28/12):</strong> +1 série nos exercícios marcados.
      </div>

      {treinos.length === 0 ? (
        <main className="content">
          <p className="empty-state">Treino em montagem. Em breve por aqui.</p>
        </main>
      ) : (
        <PaginaTreino aluno="vinicius" treinos={treinos} />
      )}

      <footer>
        Ficha de Treino — <span>Vinicius Siqueira</span> · Bloco 2 de 3 · até o Carnaval
      </footer>
    </>
  )
}
