import SceneCanvas from './scene/SceneCanvas'
import ControlPanel from './panels/ControlPanel'
import QuizMode from './quiz/QuizMode'
import { useStore } from './store'
import logoUrl from './assets/feyra-logo.png'

const RULES = [
  ['ampere', '安培定则(右手螺旋)'],
  ['left', "Fleming 左手定则(电动机)"],
  ['right', "Fleming 右手定则(发电机)"],
]

export default function App() {
  const rule = useStore((s) => s.rule)
  const quizActive = useStore((s) => s.quizActive)
  const setRule = useStore((s) => s.setRule)

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo-chip"><img src={logoUrl} alt="飞悦工作室 Feyra Studio" /></span>
          <span className="brand-title">⚡ 电磁定则模拟器</span>
        </div>
        <nav className="modes">
          {RULES.map(([key, label]) => (
            <button
              key={key}
              className={`mode ${rule === key ? 'active' : ''}`}
              onClick={() => setRule(key)}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="layout">
        <section className="stage">
          <SceneCanvas />
          <img className="watermark" src={logoUrl} alt="飞悦工作室 Feyra Studio" />
          <div className="hint">鼠标拖动旋转视角 · 滚轮缩放</div>
        </section>
        <aside className="sidebar">{quizActive ? <QuizMode /> : <ControlPanel />}</aside>
      </main>

      <footer className="footer">
        © 2026 飞悦工作室 · Feyra Studio
      </footer>
    </div>
  )
}
