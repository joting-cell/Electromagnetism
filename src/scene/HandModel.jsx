import { Html } from '@react-three/drei'
import { useStore, fieldVector } from '../store'
import MeshArrow from './MeshArrow'
import FistHand from './FistHand'

// 直导线场景中的右手:拇指沿电流方向,四指环绕导线 = 磁场方向
export default function HandModel() {
  const currentDir = useStore((s) => s.currentDir)
  const show = useStore((s) => s.showHand)
  if (!show) return null

  // 电流向下时整只手翻转,拇指随之朝下
  const flipZ = currentDir > 0 ? 0 : Math.PI
  // 指尖箭头:沿磁场环绕方向(取手所在 +X 侧的切线)
  const tipDir = fieldVector(currentDir, 0).toArray()

  return (
    <group rotation={[0, 0, flipZ]}>
      <FistHand />

      <Html position={[-0.34, 1.35, -0.2]} center distanceFactor={8}>
        <div style={{ color: '#2e7d32', fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap' }}>
          拇指 = I
        </div>
      </Html>

      {/* 指尖方向提示箭头(= 磁场环绕方向,镜像后指尖在 +X/-Z 侧) */}
      <MeshArrow dir={tipDir} origin={[0.42, 0, -0.3]} length={0.4} radius={0.02} color="#1f6feb" />

      <Html position={[-0.62, -0.7, 0]} center distanceFactor={9}>
        <div
          style={{
            background: 'rgba(46,125,50,0.85)', color: '#fff', padding: '1px 8px',
            borderRadius: 10, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap',
          }}
        >
          右手
        </div>
      </Html>
    </group>
  )
}
