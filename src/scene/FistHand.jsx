import { useMemo } from 'react'
import * as THREE from 'three'

// 浅色、偏粉的肤色,和铜色导线/线圈明显错开
const SKIN = '#fad2cb'
const SKIN_MID = '#f0bbb1'
const SKIN_DARK = '#e3a194'
const NAIL = '#fff1ee'

const Y_AXIS = new THREE.Vector3(0, 1, 0)
// 半环上某扫掠角 alpha 处的世界坐标(先在 XZ 平面,再绕 Y 旋 rotY 定位缺口)
function ptOnArc(R, alpha, rotY, y) {
  const v = new THREE.Vector3(R * Math.cos(alpha), 0, R * Math.sin(alpha))
  v.applyAxisAngle(Y_AXIS, rotY)
  v.y += y
  return v.toArray()
}
// 沿 XY 平面镜像(z→-z):把左手卷曲翻成右手卷曲,符合右手螺旋定则
const negZ = ([x, y, z]) => [x, y, -z]

// 较真实的程序化"右手握拳"模型(局部坐标:拇指沿 +Y,四指在 XZ 平面环绕原点)
// 通过父级 group 的 rotation 决定整只手朝向。直导线 / 螺线管共用此模型。
export default function FistHand({ scale = 1 }) {
  const fingers = useMemo(() => {
    const levels = [0.38, 0.13, -0.13, -0.38] // 食指→小指(自上而下)
    const lens = [1.18, 1.25, 1.18, 1.0] // 各指相对长度(中指最长)
    const rotY = Math.PI * 0.86 // 把半环缺口转到手掌(-X)一侧
    const R0 = 0.42
    return levels.map((y, i) => {
      const R = R0 * (0.92 + 0.08 * lens[i])
      const arc = Math.PI * 0.8 * lens[i] // 四指卷曲弧长(越小手指越短)
      return {
        y, R, rotY, arc, tube: 0.078,
        knuckle: negZ(ptOnArc(R, 0, rotY, y)),
        tip: negZ(ptOnArc(R, arc, rotY, y)),
        odd: i % 2,
      }
    })
  }, [])

  return (
    <group scale={scale}>
      {/* 手腕 */}
      <mesh position={[-0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.26, 0.3, 0.45, 20]} />
        <meshStandardMaterial color={SKIN_DARK} roughness={0.85} />
      </mesh>

      {/* 手背 / 手掌主体 */}
      <mesh position={[-0.42, 0, -0.04]}>
        <boxGeometry args={[0.42, 0.92, 0.58]} />
        <meshStandardMaterial color={SKIN} roughness={0.8} />
      </mesh>
      <mesh position={[-0.3, 0, -0.34]}>
        <boxGeometry args={[0.34, 0.86, 0.18]} />
        <meshStandardMaterial color={SKIN_MID} roughness={0.85} />
      </mesh>

      {/* 四指:每根用半环(卷曲)+ 指节球 + 指尖球 表示(镜像为右手卷曲) */}
      {fingers.map((f, i) => (
        <group key={i}>
          <group position={[0, f.y, 0]} rotation={[0, -f.rotY, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <torusGeometry args={[f.R, f.tube, 12, 30, f.arc]} />
              <meshStandardMaterial color={f.odd ? SKIN : SKIN_MID} roughness={0.85} />
            </mesh>
          </group>
          <mesh position={f.knuckle}>
            <sphereGeometry args={[f.tube * 1.3, 12, 12]} />
            <meshStandardMaterial color={SKIN_DARK} roughness={0.85} />
          </mesh>
          <mesh position={f.tip}>
            <sphereGeometry args={[f.tube * 1.1, 12, 12]} />
            <meshStandardMaterial color={SKIN} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* 拇指:两节,沿 +Y 伸直并略向掌侧倾(镜像后掌侧为 -Z) */}
      <group position={[-0.34, 0.46, -0.2]} rotation={[0.35, 0, 0.12]}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.1, 0.115, 0.4, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color={SKIN_DARK} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.58, -0.02]} rotation={[-0.2, 0, 0]}>
          <cylinderGeometry args={[0.085, 0.097, 0.34, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.72, -0.08]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[0.09, 0.12, 0.03]} />
          <meshStandardMaterial color={NAIL} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.75, -0.03]}>
          <sphereGeometry args={[0.068, 12, 12]} />
          <meshStandardMaterial color={SKIN} roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}
