import { useMemo } from 'react'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { useStore } from '../store'
import { SOL, helixPoints, nSignX } from './solenoidMath'
import MeshArrow from './MeshArrow'
import FistHand from './FistHand'

export default function Solenoid() {
  const currentDir = useStore((s) => s.currentDir)
  const showField = useStore((s) => s.showField)
  const showHand = useStore((s) => s.showHand)

  const pts = useMemo(() => helixPoints(currentDir), [currentDir])
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts), [pts])
  const nSign = nSignX(currentDir) // +1: N 在 +X 端

  // 电流方向箭头(沿绕线切线,按电流流向)
  const currentArrows = useMemo(() => {
    const arr = []
    const n = pts.length
    for (let k = 1; k <= 6; k++) {
      const i = Math.floor((k / 7) * (n - 2))
      const dir = pts[i + 1].clone().sub(pts[i]).normalize().toArray()
      arr.push({ pos: pts[i].toArray(), dir, key: k })
    }
    return arr
  }, [pts])

  const nx = nSign > 0 ? SOL.halfLen + 0.45 : -SOL.halfLen - 0.45
  const sx = -nx

  return (
    <group>
      {/* 线圈本体 */}
      <mesh>
        <tubeGeometry args={[curve, 400, 0.055, 12, false]} />
        <meshStandardMaterial color="#c8772f" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* 电流方向箭头 */}
      {currentArrows.map((a) => (
        <MeshArrow key={a.key} dir={a.dir} origin={a.pos} length={0.5} radius={0.03} color="#ffd400" />
      ))}
      <Html position={[0, SOL.radius + 0.5, 0]} center distanceFactor={9}>
        <div style={{ color: '#ffd400', fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap' }}>
          I 电流(黄)
        </div>
      </Html>

      {/* 轴向磁场(内部均匀,指向 N) */}
      {showField &&
        [-1.0, -0.35, 0.35, 1.0].map((x, i) => (
          <MeshArrow
            key={i}
            dir={[nSign, 0, 0]}
            origin={[x - nSign * 0.35, 0, 0]}
            length={0.7}
            radius={0.035}
            color="#3da5ff"
          />
        ))}

      {/* N / S 极标注 */}
      <Html position={[nx, 0, 0]} center distanceFactor={8}>
        <div style={badge('#e23b3b')}>N 极</div>
      </Html>
      <Html position={[sx, 0, 0]} center distanceFactor={8}>
        <div style={badge('#2f6df6')}>S 极</div>
      </Html>

      {/* 右手握住线圈:拇指指向 N 极,四指顺电流方向 */}
      {showHand && (
        <group rotation={[0, 0, nSign > 0 ? -Math.PI / 2 : Math.PI / 2]} position={[nSign > 0 ? -0.2 : 0.2, 0, 0]}>
          <FistHand scale={1.55} />
          <Html position={[0, 1.7, 0]} center distanceFactor={9}>
            <div style={badge('#2e7d32')}>右手 · 拇指→N</div>
          </Html>
        </group>
      )}
    </group>
  )
}

function badge(bg) {
  return {
    background: bg, color: '#fff', padding: '2px 9px', borderRadius: 11,
    fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap',
  }
}
