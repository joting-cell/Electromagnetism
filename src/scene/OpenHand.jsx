import * as THREE from 'three'

// 浅色、偏粉的肤色,和铜色导线/线圈明显错开
const SKIN = '#fad2cb'
const SKIN_MID = '#f0bbb1'
const NAIL = '#fff1ee'

const Y = new THREE.Vector3(0, 1, 0)
function Mat({ color = SKIN, rough = 0.8 }) {
  return <meshStandardMaterial color={color} roughness={rough} side={THREE.DoubleSide} />
}

// 一节骨头:在 a、b 两点间画圆柱,并在 b 端放关节球(统一肤色,无深浅变化)
function Bone({ a, b, r, color = SKIN }) {
  const va = new THREE.Vector3(...a)
  const vb = new THREE.Vector3(...b)
  const dir = vb.clone().sub(va)
  const len = dir.length()
  const mid = va.clone().add(vb).multiplyScalar(0.5).toArray()
  const q = new THREE.Quaternion().setFromUnitVectors(Y, dir.clone().normalize())
  return (
    <>
      <mesh position={mid} quaternion={q}>
        <cylinderGeometry args={[r, r, len, 16]} />
        <Mat color={color} />
      </mesh>
      <mesh position={b}>
        <sphereGeometry args={[r, 14, 14]} />
        <Mat color={color} />
      </mesh>
    </>
  )
}

// 由一串关节点连成的手指(整根统一肤色)
function Finger({ joints, r, nail }) {
  return (
    <>
      {joints.slice(0, -1).map((p, i) => (
        <Bone key={i} a={p} b={joints[i + 1]} r={r * (1 - i * 0.06)} />
      ))}
      {nail && (
        <mesh position={joints[joints.length - 1]}>
          <boxGeometry args={[0.05, 0.12, 0.1]} />
          <Mat color={NAIL} rough={0.45} />
        </mesh>
      )}
    </>
  )
}

// 张开的手:拇指(+Y)、食指(+Z)、中指(+X,弯折90°)互相垂直;无名指/小指折起
// 左/右手由父级 matrix 行列式正负自动镜像
export default function OpenHand({ scale = 1 }) {
  return (
    <group scale={scale}>
      {/* 手腕:圆润 */}
      <mesh position={[0.02, -0.06, -0.42]} scale={[0.11, 0.22, 0.18]}>
        <sphereGeometry args={[1, 20, 20]} />
        <Mat color={SKIN_MID} rough={0.82} />
      </mesh>
      {/* 手掌:扁平椭球,柔和无棱角 */}
      <mesh position={[0.04, -0.02, 0.0]} scale={[0.13, 0.31, 0.3]}>
        <sphereGeometry args={[1, 28, 28]} />
        <Mat />
      </mesh>
      {/* 大鱼际(拇指根部肌肉):融入掌侧 */}
      <mesh position={[0.05, 0.2, -0.02]} scale={[0.14, 0.2, 0.16]}>
        <sphereGeometry args={[1, 20, 20]} />
        <Mat color={SKIN_MID} rough={0.82} />
      </mesh>
      {/* 掌指关节脊:沿 Y 横跨掌顶,把手掌和各手指根部连成一体 */}
      <mesh position={[0.03, -0.06, 0.24]} scale={[0.12, 0.32, 0.11]}>
        <sphereGeometry args={[1, 24, 20]} />
        <Mat />
      </mesh>

      {/* 食指 = B:从掌顶沿 +Z 伸直(起点伸入掌内确保连接) */}
      <Finger r={0.082} nail joints={[[0, 0.17, 0.16], [0, 0.17, 0.5], [0, 0.165, 0.71], [0, 0.16, 0.9]]} />

      {/* 中指 = I:近节沿 +Z,随后弯折 90° 指向 +X */}
      <Finger r={0.078} nail joints={[[0, -0.02, 0.16], [0, -0.02, 0.44], [0.22, -0.02, 0.47], [0.44, -0.02, 0.47], [0.62, -0.02, 0.47]]} />

      {/* 拇指 = F:从掌侧(大鱼际)沿 +Y 伸出 */}
      <Finger r={0.092} nail joints={[[0.04, 0.28, 0.04], [0.03, 0.52, 0.08], [0.02, 0.74, 0.11]]} />

      {/* 无名指、小指:折扣进掌心(贴 +X 面,沿 -Z 折下) */}
      <Finger r={0.072} joints={[[0.12, -0.2, 0.26], [0.16, -0.2, 0.08], [0.16, -0.2, -0.04]]} />
      <Finger r={0.062} joints={[[0.11, -0.32, 0.23], [0.15, -0.32, 0.07], [0.15, -0.32, -0.02]]} />
    </group>
  )
}
