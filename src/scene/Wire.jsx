import { Html } from '@react-three/drei'
import { useStore } from '../store'
import MeshArrow from './MeshArrow'

// 直导线(沿 Y 轴)+ 电流方向箭头
export default function Wire() {
  const currentDir = useStore((s) => s.currentDir)

  return (
    <group>
      {/* 导线本体 */}
      <mesh>
        <cylinderGeometry args={[0.06, 0.06, 6, 24]} />
        <meshStandardMaterial color="#b87333" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* 电流方向箭头(黄色,沿导线) */}
      <MeshArrow
        dir={[0, currentDir, 0]}
        origin={[0, currentDir > 0 ? 0.3 : -0.3, 0]}
        length={1.6}
        radius={0.06}
        color="#ffd400"
      />
      <Html position={[0.25, currentDir > 0 ? 2.1 : -2.1, 0]} center distanceFactor={8}>
        <div style={{ color: '#ffd400', fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap' }}>
          I (电流)
        </div>
      </Html>
    </group>
  )
}
