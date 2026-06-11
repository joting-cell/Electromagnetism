import { Html } from '@react-three/drei'
import { useStore, fieldVector } from '../store'
import MeshArrow from './MeshArrow'

// 测试点 P:绕导线的一个点,显示该点磁场 B 的方向
export default function TestPoint() {
  const currentDir = useStore((s) => s.currentDir)
  const angle = useStore((s) => s.testAngle)
  const radius = useStore((s) => s.testRadius)

  const rad = (angle * Math.PI) / 180
  const pos = [radius * Math.cos(rad), 0, radius * Math.sin(rad)]
  const dir = fieldVector(currentDir, angle).toArray()

  return (
    <group>
      <mesh position={pos}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color="#ff4d6d" emissive="#ff4d6d" emissiveIntensity={0.4} />
      </mesh>
      <MeshArrow dir={dir} origin={pos} length={0.9} radius={0.04} color="#ff2d55" />
      <Html position={[pos[0], pos[1] + 0.5, pos[2]]} center distanceFactor={8}>
        <div style={{ color: '#ff2d55', fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap' }}>
          P · B
        </div>
      </Html>
    </group>
  )
}
