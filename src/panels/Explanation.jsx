import { useStore, fieldVector, axisVec, flemingThird, keyOf, AXIS_LABEL } from '../store'
import { nSignX } from '../scene/solenoidMath'

function sideName(angle) {
  const a = ((angle % 360) + 360) % 360
  if (a < 45 || a >= 315) return '右侧 (+X)'
  if (a < 135) return '前方 (靠近你, +Z)'
  if (a < 225) return '左侧 (-X)'
  return '后方 (远离你, -Z)'
}
function dirName(v) {
  const p = []
  if (v.x > 0.4) p.push('右'); if (v.x < -0.4) p.push('左')
  if (v.y > 0.4) p.push('上'); if (v.y < -0.4) p.push('下')
  if (v.z > 0.4) p.push('朝向你(穿出屏幕)'); if (v.z < -0.4) p.push('远离你(穿入屏幕)')
  return p.join(' + ') || '沿圆切线'
}

export default function Explanation() {
  const { rule, ampereSub, currentDir, testAngle, flemB, flemSecond } = useStore()

  if (rule === 'ampere' && ampereSub === 'wire') {
    const B = fieldVector(currentDir, testAngle)
    return (
      <div className="explain">
        <h3>实时说明</h3>
        <p><span className="dot dot-i" /> 电流 I:沿 <b>{currentDir > 0 ? '+Y 向上 ↑' : '-Y 向下 ↓'}</b></p>
        <p><span className="dot dot-b" /> 测试点 P:导线 <b>{sideName(testAngle)}</b></p>
        <p><span className="dot dot-b" /> 该点磁场 B:<b>{dirName(B)}</b></p>
        <hr />
        <p className="rule">👍 右手握住导线,<b>拇指指向电流</b>,四指弯曲方向就是磁场环绕方向。</p>
      </div>
    )
  }

  if (rule === 'ampere' && ampereSub === 'solenoid') {
    const nEnd = nSignX(currentDir) > 0 ? '右端 (+X)' : '左端 (-X)'
    return (
      <div className="explain">
        <h3>实时说明</h3>
        <p><span className="dot dot-i" /> 电流 I:绕线方向(看黄色箭头)</p>
        <p><span className="dot dot-b" /> 内部磁场指向 <b>N 极</b>,在 <b>{nEnd}</b></p>
        <hr />
        <p className="rule">👍 右手握住线圈,<b>四指顺着电流方向</b>,拇指所指那端就是 <b>N 极</b>。</p>
      </div>
    )
  }

  // Fleming
  const isLeft = rule === 'left'
  const third = flemingThird(flemSecond, flemB)
  const thirdKey = keyOf(third)
  return (
    <div className="explain">
      <h3>实时说明</h3>
      <p><span className="dot dot-b" /> 食指 = 磁场 B:<b>{AXIS_LABEL[flemB]}</b></p>
      <p>
        <span className="dot dot-i" /> 中指 = {isLeft ? '电流 I' : '感应电流 I'}:
        <b>{AXIS_LABEL[isLeft ? flemSecond : thirdKey]}</b>
      </p>
      <p>
        <span className="dot dot-f" /> 拇指 = {isLeft ? '受力 F' : '运动 v'}:
        <b>{AXIS_LABEL[isLeft ? thirdKey : flemSecond]}</b>
      </p>
      <hr />
      <p className="rule">
        ✋ 用<b>{isLeft ? '左' : '右'}手</b>:拇指 F、食指 B、中指 I 互相垂直。
        {isLeft ? '左手 → 电动机(已知 B、I 求受力)。' : '右手 → 发电机(已知 B、运动 求感应电流)。'}
      </p>
    </div>
  )
}
