import * as THREE from 'three'

// 螺线管几何参数(绘制与 N/S 判定共用,保证物理一致)
export const SOL = { turns: 5.5, halfLen: 1.5, radius: 0.72, samples: 260, axis: 'x' }

// 沿 X 轴的螺旋线采样点;currentDir<0 时反转点序 = 电流反向流动
export function helixPoints(currentDir = 1) {
  const { turns, halfLen, radius, samples } = SOL
  const pts = []
  for (let i = 0; i <= samples; i++) {
    const t = i / samples
    const ang = t * turns * Math.PI * 2
    const x = THREE.MathUtils.lerp(-halfLen, halfLen, t)
    pts.push(new THREE.Vector3(x, radius * Math.cos(ang), radius * Math.sin(ang)))
  }
  return currentDir > 0 ? pts : pts.reverse()
}

// 数值计算 N 极在 +X 还是 -X 端:磁矩 m ∝ Σ r × dl 的 X 分量
export function nSignX(currentDir = 1) {
  const pts = helixPoints(currentDir)
  let mx = 0
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i]
    const dl = pts[i + 1].clone().sub(p)
    const r = new THREE.Vector3(0, p.y, p.z) // 到轴线的径向分量
    mx += r.cross(dl).x
  }
  return mx > 0 ? 1 : -1
}
