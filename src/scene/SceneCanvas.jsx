import { useEffect, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, GizmoHelper, GizmoViewport } from '@react-three/drei'
import { useStore } from '../store'
import Wire from './Wire'
import FieldCircles from './FieldCircles'
import TestPoint from './TestPoint'
import HandModel from './HandModel'
import Solenoid from './Solenoid'
import FlemingScene from './FlemingScene'

function Stage() {
  const rule = useStore((s) => s.rule)
  const ampereSub = useStore((s) => s.ampereSub)
  if (rule === 'ampere' && ampereSub === 'wire') {
    return (
      <>
        <Wire />
        <FieldCircles />
        <TestPoint />
        <HandModel />
      </>
    )
  }
  if (rule === 'ampere' && ampereSub === 'solenoid') return <Solenoid />
  return <FlemingScene />
}

const VIEW_POS = {
  free: [4.5, 3, 6],
  front: [0, 0, 8],
  top: [0, 8, 0.001],
  side: [8, 0, 0],
}

// 根据 view 状态切换相机预设位置
function CameraRig({ controls }) {
  const view = useStore((s) => s.view)
  const { camera } = useThree()
  useEffect(() => {
    const p = VIEW_POS[view] || VIEW_POS.free
    camera.position.set(...p)
    camera.lookAt(0, 0, 0)
    if (controls.current) {
      controls.current.target.set(0, 0, 0)
      controls.current.update()
    }
  }, [view, camera, controls])
  return null
}

export default function SceneCanvas() {
  const showAxes = useStore((s) => s.showAxes)
  const quizActive = useStore((s) => s.quizActive)
  const controls = useRef()

  return (
    <Canvas camera={{ position: VIEW_POS.free, fov: 45 }} dpr={[1, 2]}>
      <color attach="background" args={['#0e1726']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 8, 6]} intensity={1.1} />
      <directionalLight position={[-6, -3, -4]} intensity={0.4} />

      <Stage />

      {showAxes && <axesHelper args={[3]} />}

      <OrbitControls
        ref={controls}
        makeDefault
        enableRotate={!quizActive}
        enablePan={false}
        minDistance={3}
        maxDistance={20}
      />
      <CameraRig controls={controls} />

      <GizmoHelper alignment="bottom-right" margin={[70, 70]}>
        <GizmoViewport axisColors={['#ff6b6b', '#51cf66', '#4dabf7']} labelColor="#fff" />
      </GizmoHelper>
    </Canvas>
  )
}
