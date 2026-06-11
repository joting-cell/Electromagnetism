import { useStore, AXIS_LABEL } from '../store'
import Explanation from './Explanation'

const VIEWS = [['free', '自由'], ['front', '正视'], ['top', '俯视'], ['side', '侧视']]
const TITLES = {
  ampere: '安培定则',
  left: 'Fleming 左手定则(电动机)',
  right: 'Fleming 右手定则(发电机)',
}

export default function ControlPanel() {
  const s = useStore()
  const { rule, ampereSub } = s

  return (
    <div className="panel">
      <h2>控制面板 · {TITLES[rule]}</h2>

      {rule === 'ampere' && (
        <div className="group">
          <label>子模式</label>
          <div className="row">
            <button className={`btn ${ampereSub === 'wire' ? 'active' : ''}`} onClick={() => s.setAmpereSub('wire')}>
              直导线
            </button>
            <button className={`btn ${ampereSub === 'solenoid' ? 'active' : ''}`} onClick={() => s.setAmpereSub('solenoid')}>
              螺线管
            </button>
          </div>
        </div>
      )}

      {rule === 'ampere' && (
        <div className="group">
          <label>电流方向</label>
          <button className="btn primary" onClick={s.flipCurrent}>
            翻转电流 ⇅(当前:{s.currentDir > 0 ? (ampereSub === 'wire' ? '向上 ↑' : '正向') : (ampereSub === 'wire' ? '向下 ↓' : '反向')})
          </button>
        </div>
      )}

      {rule === 'ampere' && ampereSub === 'wire' && (
        <div className="group">
          <label>测试点 P 位置(绕导线角度):{s.testAngle}°</label>
          <input type="range" min="0" max="359" step="1" value={s.testAngle}
            onChange={(e) => s.setTestAngle(Number(e.target.value))} />
        </div>
      )}

      {rule !== 'ampere' && (
        <>
          <div className="group">
            <label>磁场 B 方向(食指)</label>
            <button className="btn primary" onClick={s.cycleFlemB}>
              切换 B:{AXIS_LABEL[s.flemB]}
            </button>
          </div>
          <div className="group">
            <label>{rule === 'left' ? '电流 I 方向(中指)' : '运动 v 方向(拇指)'}</label>
            <button className="btn primary" onClick={s.cycleFlemSecond}>
              切换:{AXIS_LABEL[s.flemSecond]}
            </button>
          </div>
        </>
      )}

      <div className="group">
        <label>视角</label>
        <div className="row">
          {VIEWS.map(([v, label]) => (
            <button key={v} className={`btn ${s.view === v ? 'active' : ''}`} onClick={() => s.setView(v)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="group">
        <label>显示选项</label>
        <div className="row">
          <button className={`btn ${s.showHand ? 'active' : ''}`} onClick={s.toggleHand}>✋ 手势</button>
          {rule === 'ampere' && (
            <button className={`btn ${s.showField ? 'active' : ''}`} onClick={s.toggleField}>🔵 磁场</button>
          )}
          <button className={`btn ${s.showAxes ? 'active' : ''}`} onClick={s.toggleAxes}>xyz 轴</button>
        </div>
      </div>

      <Explanation />

      <button className="btn quiz" onClick={s.startQuiz}>✏️ 进入练习模式</button>
    </div>
  )
}
