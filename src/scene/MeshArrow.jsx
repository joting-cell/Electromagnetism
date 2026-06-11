import { useMemo } from 'react'
import * as THREE from 'three'

// 一个由圆柱(杆)+ 圆锥(箭头)组成的 3D 箭头,默认朝 +Y,可旋转到任意方向
export default function MeshArrow({
  dir = [0, 1, 0],
  origin = [0, 0, 0],
  length = 1,
  color = 'red',
  radius = 0.035,
}) {
  const quaternion = useMemo(() => {
    const from = new THREE.Vector3(0, 1, 0)
    const to = new THREE.Vector3(...dir).normalize()
    return new THREE.Quaternion().setFromUnitVectors(from, to)
  }, [dir[0], dir[1], dir[2]])

  const shaftLen = length * 0.72
  const headLen = length * 0.28

  return (
    <group position={origin} quaternion={quaternion}>
      <mesh position={[0, shaftLen / 2, 0]}>
        <cylinderGeometry args={[radius, radius, shaftLen, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, shaftLen + headLen / 2, 0]}>
        <coneGeometry args={[radius * 2.4, headLen, 18]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  )
}
