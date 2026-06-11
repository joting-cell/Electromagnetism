import { useStore, AXIS_LABEL } from '../store'

const AXIS_KEYS = ['+y', '-y', '+x', '-x', '+z', '-z']

export default function QuizMode() {
  const { rule, quiz, quizPicked, score, currentDir, answerQuiz, nextQuestion, exitQuiz } = useStore()
  if (!quiz) return null
  const answered = !!quizPicked
  const correct = quizPicked === quiz.answer

  return (
    <div className="panel">
      <h2>练习模式</h2>
      <div className="score">得分:{score.correct} / {score.total}</div>

      {quiz.kind === 'wire' && (
        <WireQ quiz={quiz} currentDir={currentDir} answered={answered} quizPicked={quizPicked} correct={correct} answerQuiz={answerQuiz} />
      )}
      {quiz.kind === 'sol' && (
        <SolQ quiz={quiz} answered={answered} quizPicked={quizPicked} correct={correct} answerQuiz={answerQuiz} />
      )}
      {quiz.kind === 'flem' && (
        <FlemQ rule={rule} quiz={quiz} answered={answered} quizPicked={quizPicked} answerQuiz={answerQuiz} />
      )}

      {answered && (
        <div className={`feedback ${correct ? 'ok' : 'no'}`}>
          {correct ? '✅ 正确!' : '❌ 不对'}
          <p>正确答案:<b>{answerText(quiz)}</b>。看右侧揭晓的手势验证一下。</p>
        </div>
      )}

      <div className="row">
        {answered && <button className="btn primary" onClick={nextQuestion}>下一题 →</button>}
        <button className="btn" onClick={exitQuiz}>退出练习</button>
      </div>
    </div>
  )
}

function WireQ({ quiz, currentDir, answered, quizPicked, correct, answerQuiz }) {
  const side = quiz.angle === 0 ? '右侧' : '左侧'
  return (
    <>
      <div className="question">
        <p>黄色箭头 = <b>电流方向({currentDir > 0 ? '向上' : '向下'})</b>;红点 P 在导线 <b>{side}</b>。</p>
        <p>该点磁场方向是?</p>
      </div>
      <div className="row">
        <OptBtn ok={answered && quiz.answer === 'out'} bad={answered && quizPicked === 'out' && !correct}
          disabled={answered} onClick={() => answerQuiz('out')}>⊙ 穿出屏幕</OptBtn>
        <OptBtn ok={answered && quiz.answer === 'in'} bad={answered && quizPicked === 'in' && !correct}
          disabled={answered} onClick={() => answerQuiz('in')}>⊗ 穿入屏幕</OptBtn>
      </div>
    </>
  )
}

function SolQ({ quiz, answered, quizPicked, correct, answerQuiz }) {
  return (
    <>
      <div className="question">
        <p>黄色箭头 = 线圈里的 <b>电流绕向</b>。</p>
        <p>哪一端是 <b>N 极</b>?</p>
      </div>
      <div className="row">
        <OptBtn ok={answered && quiz.answer === 'left'} bad={answered && quizPicked === 'left' && !correct}
          disabled={answered} onClick={() => answerQuiz('left')}>左端 (-X)</OptBtn>
        <OptBtn ok={answered && quiz.answer === 'right'} bad={answered && quizPicked === 'right' && !correct}
          disabled={answered} onClick={() => answerQuiz('right')}>右端 (+X)</OptBtn>
      </div>
    </>
  )
}

function FlemQ({ rule, quiz, answered, quizPicked, answerQuiz }) {
  const isLeft = rule === 'left'
  return (
    <>
      <div className="question">
        <p>已知磁场 B = <b>{AXIS_LABEL[quiz.bKey]}</b>,
          {isLeft ? '电流 I' : '运动 v'} = <b>{AXIS_LABEL[quiz.secondKey]}</b>。</p>
        <p>求{isLeft ? '导体受力 F' : '感应电流 I'} 的方向?</p>
      </div>
      <div className="grid2">
        {AXIS_KEYS.map((k) => (
          <OptBtn key={k}
            ok={answered && quiz.answer === k}
            bad={answered && quizPicked === k && quiz.answer !== k}
            disabled={answered} onClick={() => answerQuiz(k)}>{AXIS_LABEL[k]}</OptBtn>
        ))}
      </div>
    </>
  )
}

function OptBtn({ children, ok, bad, disabled, onClick }) {
  return (
    <button className={`btn big ${ok ? 'good' : ''} ${bad ? 'bad' : ''}`} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  )
}

function answerText(quiz) {
  if (quiz.kind === 'wire') return quiz.answer === 'out' ? '穿出屏幕 ⊙' : '穿入屏幕 ⊗'
  if (quiz.kind === 'sol') return quiz.answer === 'right' ? '右端 (+X)' : '左端 (-X)'
  return AXIS_LABEL[quiz.answer]
}
