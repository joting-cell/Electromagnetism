import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { useStore, axisVec, flemingThird } from '../store'
import MeshArrow from './MeshArrow'
import OpenHand from './OpenHand'

const C = { B: '#3da5ff', current: '#ff2d55', force: '#2ec27e', motion: '#ff9f1c' }

export default function FlemingScene() {
  const rule = useStore((s) => s.rule) // 'left'(电动机) | 'right'(发电机)
  const bKey = useStore((s) => s.flemB)
  const secondKey = useStore((s) => s.flemSecond)
  const showHand = useStore((s) => s.showHand)
  const handRef = useRef()

  const bVec = axisVec(bKey)
  const secondVec = axisVec(secondKey)
  const thirdVec = flemingThird(secondKey, bKey) // second × B

  const isLeft = rule === 'left'
  // 量的归属
  const currentVec = isLeft ? secondVec : thirdVec
  const motionOrForceVec = isLeft ? thirdVec : secondVec // 左:F(thumb)=third;右:运动(thumb)=second
  const thumbVec = motionOrForceVec

  // 手的朝向矩阵:局部 中指(+X)/拇指(+Y)/食指(+Z) → 世界向量
  // 左:makeBasis(current, F, B);右:makeBasis(current, motion, B)
  const matrix = useMemo(() => {
    const middle = currentVec.clone() // 中指 = 电流
    const thumb = thumbVec.clone() // 拇指 = 力/运动
    const index = bVec.clone() // 食指 = 磁场
    const m = new THREE.Matrix4().makeBasis(middle, thumb, index)
    m.setPosition(-2.4, -0.3, 1.9)
    return m
  }, [currentVec, thumbVec, bVec])

  useLayoutEffect(() => {
    if (handRef.current) handRef.current.matrix.copy(matrix)
  }, [matrix])

  // 磁极板:N 在 -B 侧,S 在 +B 侧(B 由 N 指向 S)
  const poleDist = 2.0
  const nPos = bVec.clone().multiplyScalar(-poleDist).toArray()
  const sPos = bVec.clone().multiplyScalar(poleDist).toArray()
  const plateQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), bVec)

  return (
    <group>
      {/* 磁极板 */}
      <mesh position={nPos} quaternion={plateQuat}>
        <boxGeometry args={[1.6, 0.18, 1.6]} />
        <meshStandardMaterial color="#e23b3b" />
      </mesh>
      <mesh position={sPos} quaternion={plateQuat}>
        <boxGeometry args={[1.6, 0.18, 1.6]} />
        <meshStandardMaterial color="#2f6df6" />
      </mesh>
      <Html position={nPos} center distanceFactor={9}><div style={badge('#e23b3b')}>N</div></Html>
      <Html position={sPos} center distanceFactor={9}><div style={badge('#2f6df6')}>S</div></Html>

      {/* 导体棒:沿电流方向 */}
      <mesh quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), currentVec)}>
        <cylinderGeometry args={[0.09, 0.09, 3.2, 20]} />
        <meshStandardMaterial color="#cccccc" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* 三个向量箭头 */}
      <VecArrow vec={bVec} color={C.B} label="B 磁场" />
      {isLeft ? (
        <>
          <VecArrow vec={secondVec} color={C.current} label="I 电流" />
          <VecArrow vec={thirdVec} color={C.force} label="F 受力" />
        </>
      ) : (
        <>
          <VecArrow vec={secondVec} color={C.motion} label="运动 v" />
          <VecArrow vec={thirdVec} color={C.current} label="I 感应电流" />
        </>
      )}

      {/* 张开手(左/右由 matrix 行列式自动镜像) */}
      {showHand && (
        <group ref={handRef} matrixAutoUpdate={false}>
          <OpenHand scale={0.85} />
        </group>
      )}
    </group>
  )
}

function VecArrow({ vec, color, label }) {
  const dir = vec.toArray()
  const labelPos = vec.clone().multiplyScalar(1.75).toArray()
  return (
    <>
      <MeshArrow dir={dir} origin={[0, 0, 0]} length={1.5} radius={0.05} color={color} />
      <Html position={labelPos} center distanceFactor={9}>
        <div style={badge(color)}>{label}</div>
      </Html>
    </>
  )
}

function badge(bg) {
  return {
    background: bg, color: '#fff', padding: '2px 9px', borderRadius: 11,
    fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap',
  }
}
