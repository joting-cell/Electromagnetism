import { create } from 'zustand'
import * as THREE from 'three'
import { nSignX } from './scene/solenoidMath'

// ---------- 轴向工具 ----------
export const AXES = {
  '+x': [1, 0, 0], '-x': [-1, 0, 0],
  '+y': [0, 1, 0], '-y': [0, -1, 0],
  '+z': [0, 0, 1], '-z': [0, 0, -1],
}
const ORDER = ['+x', '+y', '+z', '-x', '-y', '-z']
export function axisVec(k) { return new THREE.Vector3(...AXES[k]) }
export function perpKeys(k) {
  const v = axisVec(k)
  return ORDER.filter((o) => Math.abs(axisVec(o).dot(v)) < 1e-6)
}
export function keyOf(v) {
  let best = null, bd = -2
  for (const k of ORDER) { const d = axisVec(k).dot(v); if (d > bd) { bd = d; best = k } }
  return best
}
export const AXIS_LABEL = {
  '+x': '向右 →', '-x': '向左 ←', '+y': '向上 ↑', '-y': '向下 ↓',
  '+z': '朝向你(穿出屏幕)', '-z': '远离你(穿入屏幕)',
}
// Fleming 第三量 = 第二量 × 磁场(F=I×B 或 induced I=v×B)
export function flemingThird(secondKey, bKey) {
  return axisVec(secondKey).cross(axisVec(bKey))
}

// ---------- 安培定则:直导线磁场 ----------
export function fieldVector(currentDir, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180
  const I = new THREE.Vector3(0, currentDir, 0)
  const radial = new THREE.Vector3(Math.cos(rad), 0, Math.sin(rad))
  return I.cross(radial).normalize()
}

// ---------- 出题 ----------
function makeQuestion(state) {
  const { rule, ampereSub } = state
  if (rule === 'ampere' && ampereSub === 'wire') {
    const currentDir = Math.random() < 0.5 ? 1 : -1
    const angle = Math.random() < 0.5 ? 0 : 180
    const bz = fieldVector(currentDir, angle).z
    return { kind: 'wire', currentDir, angle, answer: bz > 0 ? 'out' : 'in' }
  }
  if (rule === 'ampere' && ampereSub === 'solenoid') {
    const currentDir = Math.random() < 0.5 ? 1 : -1
    return { kind: 'sol', currentDir, answer: nSignX(currentDir) > 0 ? 'right' : 'left' }
  }
  // Fleming 左/右手
  const bKey = ORDER[Math.floor(Math.random() * ORDER.length)]
  const perps = perpKeys(bKey)
  const secondKey = perps[Math.floor(Math.random() * perps.length)]
  const answerKey = keyOf(flemingThird(secondKey, bKey))
  return { kind: 'flem', bKey, secondKey, answerKey, answer: answerKey }
}

// 把题目灌入实时场景状态
function applyQuestion(q) {
  if (q.kind === 'wire') return { currentDir: q.currentDir, testAngle: q.angle, view: 'front' }
  if (q.kind === 'sol') return { currentDir: q.currentDir, view: 'free' }
  return { flemB: q.bKey, flemSecond: q.secondKey, view: 'free' }
}

export const useStore = create((set, get) => ({
  rule: 'ampere', // 'ampere' | 'left' | 'right'
  ampereSub: 'wire', // 'wire' | 'solenoid'

  currentDir: 1,
  testAngle: 0,
  testRadius: 1.2,

  flemB: '+y', // Fleming 磁场方向
  flemSecond: '+x', // Fleming 第二量:左手=电流,右手=运动

  showHand: true,
  showField: true,
  showAxes: false,
  view: 'free',

  quizActive: false,
  quiz: null,
  quizPicked: null,
  score: { correct: 0, total: 0 },

  setRule: (rule) => set({ rule, quizActive: false, quiz: null, quizPicked: null, showHand: true, view: 'free' }),
  setAmpereSub: (ampereSub) => set({ ampereSub, quizActive: false, quiz: null, quizPicked: null, showHand: true }),

  flipCurrent: () => set((s) => ({ currentDir: s.currentDir * -1 })),
  setTestAngle: (a) => set({ testAngle: a }),

  cycleFlemB: () => set((s) => {
    const i = ORDER.indexOf(s.flemB)
    const flemB = ORDER[(i + 1) % ORDER.length]
    const perps = perpKeys(flemB)
    const flemSecond = perps.includes(s.flemSecond) ? s.flemSecond : perps[0]
    return { flemB, flemSecond }
  }),
  cycleFlemSecond: () => set((s) => {
    const perps = perpKeys(s.flemB)
    const i = perps.indexOf(s.flemSecond)
    return { flemSecond: perps[(i + 1) % perps.length] }
  }),

  toggleHand: () => set((s) => ({ showHand: !s.showHand })),
  toggleField: () => set((s) => ({ showField: !s.showField })),
  toggleAxes: () => set((s) => ({ showAxes: !s.showAxes })),
  setView: (v) => set({ view: v }),

  startQuiz: () => {
    const q = makeQuestion(get())
    set({ quizActive: true, quiz: q, quizPicked: null, showHand: false, ...applyQuestion(q) })
  },
  nextQuestion: () => {
    const q = makeQuestion(get())
    set({ quiz: q, quizPicked: null, showHand: false, ...applyQuestion(q) })
  },
  answerQuiz: (pick) => set((s) => {
    if (s.quizPicked) return {}
    const ok = pick === s.quiz.answer
    return {
      quizPicked: pick,
      showHand: true,
      score: { correct: s.score.correct + (ok ? 1 : 0), total: s.score.total + 1 },
    }
  }),
  exitQuiz: () => set({ quizActive: false, quiz: null, quizPicked: null, showHand: true, view: 'free' }),
}))
