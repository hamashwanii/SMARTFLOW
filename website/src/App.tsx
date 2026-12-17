import { useUrlOptions } from './ui/useUrlOptions'
import { useSimulation } from './state/useSimulation'
import { Charts } from './components/Charts'
import { Comparison } from './components/Comparison'
import { ControllerPanel } from './components/ControllerPanel'
import { ControlsCard } from './components/ControlsCard'
import { DecisionLog } from './components/DecisionLog'
import { Header } from './components/Header'
import { HowItWorks } from './components/HowItWorks'
import { KpiStrip } from './components/KpiStrip'
import { MapCard } from './components/MapCard'
import './components/styles/primitives.css'
import './components/styles/layout.css'
import './components/styles/controller.css'
import './components/styles/metrics.css'
import './components/styles/how-it-works.css'
import './components/styles/responsive.css'

/**
 * Page layout. Every panel reads the shared Simulation directly; the whole tree
 * re-renders when `useSimulation` bumps its version (about 8 times a second).
 */
export default function App() {
  const ctl = useSimulation()
  useUrlOptions(ctl)

  const { sim, view } = ctl
  // Split view shows both maps; the panels then follow the adaptive controller.
  const engine = view === 'fixed' ? sim.fixed : sim.adaptive
  const panelNote = view === 'split' ? 'Showing the adaptive junction (left map).' : undefined

  return (
    <div className="page">
      <Header ctl={ctl} />

      <main className="main">
        <div className={view === 'split' ? 'hero hero--split' : 'hero'}>
          <MapCard ctl={ctl} />
          <div className="side">
            <ControllerPanel engine={engine} note={panelNote} />
            <ControlsCard ctl={ctl} />
          </div>
        </div>

        <KpiStrip engine={engine} />
        <Comparison sim={sim} />
        <Charts history={sim.history} />
        <DecisionLog decisions={sim.adaptive.decisions} />
        <HowItWorks />
      </main>

      <footer className="footer">
        <p>SmartFlow · software simulation, no real sensors</p>
        <p>Arrivals are random but reproducible (seeded).</p>
      </footer>
    </div>
  )
}
