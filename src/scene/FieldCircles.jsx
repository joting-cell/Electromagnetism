import { useStore, fieldVector } from '../store'
import MeshArrow from './MeshArrow'

const RADII = [0.7, 1.3]
const LEVELS = [-1.4, 0, 1.4]
const ARROW_ANGLES = [0, 90, 180, 270] // 每个圆上放 4 个方向箭头

// 围绕导线的磁场同心圆 + 切向方向箭头
export default function FieldCircles() {
  const currentDir = useStore((s) => s.currentDir)
  const show = useStore((s) => s.showField)
  if (!show) return null

  const rings = []
  for (const y of LEVELS) {
    for (const r of RADII) {
      // 圆环本体
      rings.push(
        <mesh key={`ring-${y}-${r}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.012, 8, 64]} />
          <meshStandardMaterial color="#3da5ff" />
        </mesh>
      )
      // 方向箭头(切线 = 磁场方向)
      for (const a of ARROW_ANGLES) {
        const rad = (a * Math.PI) / 180
        const pos = [r * Math.cos(rad), y, r * Math.sin(rad)]
        const dir = fieldVector(currentDir, a).toArray()
        rings.push(
          <MeshArrow
            key={`arr-${y}-${r}-${a}`}
            dir={dir}
            origin={pos}
            length={0.42}
            radius={0.022}
            color="#3da5ff"
          />
        )
      }
    }
  }
  return <group>{rings}</group>
}
