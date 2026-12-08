import React, { useState } from 'react'
import { HelpCircle, Trophy, RotateCcw, ChevronLeft, ChevronRight, CheckCircle, XCircle, BookOpen, Target, Zap, Filter, Settings } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { anatomicalDatabase } from '../data/database'
import { getQuizStructures } from './ViewerArea'
import { QuizQuestion, QuizType, DifficultyLevel, SpeciesCategory, QuizSession, AnswerExplanation } from '../types/anatomy'

const QUIZ_TYPES: { id: QuizType; label: string; icon: React.ReactNode; description: string }[] = [
  { id: 'bone_identification', label: 'Bone ID', icon: <Target size={16} />, description: 'Identify highlighted bones' },
  { id: 'muscle_identification', label: 'Muscle ID', icon: <Zap size={16} />, description: 'Identify highlighted muscles' },
  { id: 'landmark_identification', label: 'Landmark ID', icon: <BookOpen size={16} />, description: 'Identify anatomical landmarks' },
  { id: 'left_right_determination', label: 'Left/Right', icon: <RotateCcw size={16} />, description: 'Determine bone laterality' },
  { id: 'species_identification', label: 'Species ID', icon: <HelpCircle size={16} />, description: 'Identify species from structure' },
  { id: 'comparative_anatomy', label: 'Comparative', icon: <Filter size={16} />, description: 'Compare structures across species' },
  { id: 'anatomical_orientation', label: 'Orientation', icon: <Target size={16} />, description: 'Identify anatomical directions' },
  { id: 'mixed', label: 'Mixed Exam', icon: <Trophy size={16} />, description: 'All question types combined' },
]

const DIFFICULTIES: { id: DifficultyLevel; label: string; color: string; questions: number }[] = [
  { id: 'beginner', label: 'Beginner', color: 'var(--color-success)', questions: 10 },
  { id: 'intermediate', label: 'Intermediate', color: 'var(--color-warning)', questions: 15 },
  { id: 'advanced', label: 'Advanced', color: 'var(--color-error)', questions: 20 },
]

const SPECIES_LABELS: Record<string, string> = {
  equine: 'Horse',
  bovine: 'Cattle',
  buffalo: 'Buffalo',
  ovine: 'Sheep',
  caprine: 'Goat',
  camelid: 'Camel',
  canine: 'Dog',
  porcine: 'Pig',
}

export function QuizTab() {
  const { quizSession, setQuizSession, updateQuizScore, addIncorrectQuestion, completeQuiz } = useAppStore()
  const viewer = useAppStore((state) => state.viewer)
  const setQuiz3D = useAppStore((state) => state.setQuiz3D)
  const clearQuiz3D = useAppStore((state) => state.clearQuiz3D)
  const setSelectedStructure = useAppStore((state) => state.setSelectedStructure)
  const requestFocus = useAppStore((state) => state.requestFocus)
  const [quizType, setQuizType] = useState<QuizType>('mixed')
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('beginner')
  const [selectedSpecies, setSelectedSpecies] = useState<SpeciesCategory[]>(['equine', 'bovine', 'canine'])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [showResults, setShowResults] = useState(false)

  // --- 3D quiz modes ("Find it" / "Identify") — the quiz happens in the
  // 3D viewer, not in this panel. 5 rounds, 10 points per correct answer.
  const [mode3D, setMode3D] = useState<'find' | 'identify' | null>(null)
  const [round3D, setRound3D] = useState(1)
  const [score3D, setScore3D] = useState(0)
  const [target3D, setTarget3D] = useState<{ id: string; type: 'bone' | 'muscle'; label: string } | null>(null)
  const [identifyOptions, setIdentifyOptions] = useState<string[]>([])
  const [identifyPicked, setIdentifyPicked] = useState<string | null>(null)
  const [findFeedback, setFindFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [finished3D, setFinished3D] = useState(false)
  const awardedNonceRef = React.useRef(0)

  const pickTarget = (excludeId?: string) => {
    const species = viewer.selectedSpecies ?? 'equine'
    const region = viewer.selectedRegion ?? 'shoulder'
    const pool = getQuizStructures(species, region).filter((st) => st.id !== excludeId)
    if (!pool.length) return null
    return pool[Math.floor(Math.random() * pool.length)]
  }

  const startFind3D = () => {
    const target = pickTarget()
    if (!target) return
    setMode3D('find')
    setRound3D(1)
    setScore3D(0)
    setTarget3D(target)
    setFindFeedback(null)
    setFinished3D(false)
    setQuiz3D({ mode: 'find', targetId: target.id, targetLabel: target.label })
  }

  const startIdentify3D = () => {
    const target = pickTarget()
    if (!target) return
    const species = viewer.selectedSpecies ?? 'equine'
    const region = viewer.selectedRegion ?? 'shoulder'
    const pool = getQuizStructures(species, region).filter((st) => st.id !== target.id)
    const distractors = [...pool].sort(() => Math.random() - 0.5).slice(0, 3).map((st) => st.label)
    setIdentifyOptions([...distractors, target.label].sort(() => Math.random() - 0.5))
    setMode3D('identify')
    setRound3D(1)
    setScore3D(0)
    setTarget3D(target)
    setIdentifyPicked(null)
    setFinished3D(false)
    // Highlight + fly to the structure (no detail panel — that would show the answer).
    setSelectedStructure(target.id)
    requestFocus(target.id)
  }

  const nextRound3D = () => {
    if (round3D >= 5) {
      setFinished3D(true)
      return
    }
    const target = pickTarget(target3D?.id)
    if (!target) return
    setRound3D(round3D + 1)
    setTarget3D(target)
    setFindFeedback(null)
    setIdentifyPicked(null)
    if (mode3D === 'find') {
      setQuiz3D({ mode: 'find', targetId: target.id, targetLabel: target.label })
    } else {
      const species = viewer.selectedSpecies ?? 'equine'
      const region = viewer.selectedRegion ?? 'shoulder'
      const pool = getQuizStructures(species, region).filter((st) => st.id !== target.id)
      const distractors = [...pool].sort(() => Math.random() - 0.5).slice(0, 3).map((st) => st.label)
      setIdentifyOptions([...distractors, target.label].sort(() => Math.random() - 0.5))
      setSelectedStructure(target.id)
      requestFocus(target.id)
    }
  }

  const exit3D = () => {
    clearQuiz3D()
    setSelectedStructure(null)
    setMode3D(null)
    setTarget3D(null)
    setFindFeedback(null)
    setIdentifyPicked(null)
    setFinished3D(false)
  }

  const handleIdentifyAnswer = (label: string) => {
    if (identifyPicked || !target3D) return
    setIdentifyPicked(label)
    if (label === target3D.label) setScore3D((sc) => sc + 10)
  }

  // "Find it" answers arrive via the store (a 3D click while in find mode).
  React.useEffect(() => {
    const last = viewer.quiz3D.lastAnswer
    if (!last || mode3D !== 'find' || last.nonce === awardedNonceRef.current) return
    awardedNonceRef.current = last.nonce
    setFindFeedback(last.correct ? 'correct' : 'wrong')
    if (last.correct) setScore3D((sc) => sc + 10)
  }, [viewer.quiz3D.lastAnswer, mode3D])

  // Questions come from the anatomical database: the 16 textbook questions
  // plus the auto-generated muscle questions (action + innervation),
  // filtered by type / difficulty / species.
  const generateQuestions = (type: QuizType, diff: DifficultyLevel, species: SpeciesCategory[], count: number): QuizQuestion[] => {
    return anatomicalDatabase.getQuizQuestions(type, diff, species, count)
  }

  const questions = quizSession?.questions || []
  const currentQuestion = questions[questionIndex]
  const progress = quizSession ? ((questionIndex + 1) / questions.length) * 100 : 0
  const score = quizSession?.score || 0

  const startQuiz = () => {
    const newQuestions = generateQuestions(quizType, difficulty, selectedSpecies, DIFFICULTIES.find(d => d.id === difficulty)?.questions || 10)
    const newSession: QuizSession = {
      id: `quiz-${Date.now()}`,
      type: quizType,
      difficulty,
      species: selectedSpecies,
      questionCount: newQuestions.length,
      questions: newQuestions,
      score: 0,
      completed: false,
      startedAt: new Date().toISOString(),
      incorrectQuestions: [],
    }
    setQuizSession(newSession)
    setQuestionIndex(0)
    setSelectedAnswer(null)
    setShowFeedback(false)
    setShowResults(false)
  }

  const handleAnswer = (answerId: string) => {
    if (showFeedback || !currentQuestion) return
    setSelectedAnswer(answerId)
    setShowFeedback(true)

    const isCorrect = answerId === currentQuestion.correctAnswer
    if (isCorrect) {
      updateQuizScore(score + 10)
    } else {
      addIncorrectQuestion(currentQuestion.id)
    }
  }

  const nextQuestion = () => {
    if (questionIndex < questions.length - 1) {
      setQuestionIndex(questionIndex + 1)
      setSelectedAnswer(null)
      setShowFeedback(false)
    } else {
      completeQuiz()
      setShowResults(true)
    }
  }

  const restartQuiz = () => {
    setQuizSession(null)
    setShowResults(false)
  }

  if (mode3D) {
    return (
      <div className="quiz-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', height: '100%' }}>
        <div className="quiz-header">
          <div className="quiz-progress">
            {mode3D === 'find' ? 'Find it in 3D' : 'Name it in 3D'} — Round <strong>{round3D}</strong> of <strong>5</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
            <Trophy size={16} style={{ color: 'var(--color-warning)' }} />
            <span className="quiz-score">{score3D}</span>
          </div>
        </div>

        {finished3D ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-6) 0' }}>
            <div style={{ fontSize: '48px', marginBottom: 'var(--space-2)' }}>{score3D >= 30 ? '🎉' : '📚'}</div>
            <h2 style={{ marginBottom: 'var(--space-2)' }}>
              {score3D >= 30 ? 'Well done!' : 'Keep practising'}
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
              You scored {score3D} / 50 in the 3D quiz.
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={mode3D === 'find' ? startFind3D : startIdentify3D}>
                <RotateCcw size={16} /> Play again
              </button>
              <button className="btn btn-secondary" onClick={exit3D}>Back to setup</button>
            </div>
          </div>
        ) : mode3D === 'find' ? (
          <>
            <div className="quiz-question">
              <div className="quiz-question-text">
                Click the <strong>{target3D?.label}</strong> in the 3D viewer.
              </div>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)' }}>
                The banner above the viewer shows the target too. Use the Fly To button in the
                detail panel if you get lost — but the answer has to be a click on the model.
              </p>
            </div>
            {findFeedback && (
              <div className={`quiz-feedback ${findFeedback === 'correct' ? 'correct' : 'incorrect'}`}>
                <div className="quiz-feedback-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  {findFeedback === 'correct' ? <CheckCircle size={20} /> : <XCircle size={20} />}
                  {findFeedback === 'correct' ? 'Correct — that is the ' + (target3D?.label ?? '') + '!' : 'Not that one — try again.'}
                </div>
              </div>
            )}
            <div className="quiz-navigation">
              <button className="btn btn-secondary" onClick={exit3D}>
                <ChevronLeft size={16} /> Exit 3D quiz
              </button>
              <button className="btn btn-primary" onClick={nextRound3D} disabled={findFeedback !== 'correct'}>
                {round3D === 5 ? 'See score' : 'Next round'}
                <ChevronRight size={16} />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="quiz-question">
              <div className="quiz-question-text">
                What is the highlighted structure in the 3D viewer?
              </div>
            </div>
            <div className="quiz-options">
              {identifyOptions.map((label, i) => (
                <button
                  key={label}
                  className={`quiz-option ${identifyPicked === label ? 'selected' : ''} ${identifyPicked && label === target3D?.label ? 'correct' : ''} ${identifyPicked === label && label !== target3D?.label ? 'incorrect' : ''}`}
                  onClick={() => handleIdentifyAnswer(label)}
                  disabled={!!identifyPicked}
                >
                  <span className="quiz-option-letter">{String.fromCharCode(65 + i)}</span>
                  <span className="quiz-option-text">{label}</span>
                  {identifyPicked && label === target3D?.label && <CheckCircle size={20} style={{ color: 'var(--color-success)' }} />}
                  {identifyPicked === label && label !== target3D?.label && <XCircle size={20} style={{ color: 'var(--color-error)' }} />}
                </button>
              ))}
            </div>
            {identifyPicked && (
              <div className={`quiz-feedback ${identifyPicked === target3D?.label ? 'correct' : 'incorrect'}`}>
                <div className="quiz-feedback-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  {identifyPicked === target3D?.label ? <CheckCircle size={20} /> : <XCircle size={20} />}
                  {identifyPicked === target3D?.label ? 'Correct!' : `Incorrect — that is the ${target3D?.label}.`}
                </div>
              </div>
            )}
            <div className="quiz-navigation">
              <button className="btn btn-secondary" onClick={exit3D}>
                <ChevronLeft size={16} /> Exit 3D quiz
              </button>
              <button className="btn btn-primary" onClick={nextRound3D} disabled={!identifyPicked}>
                {round3D === 5 ? 'See score' : 'Next round'}
                <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>
    )
  }

  if (showResults && quizSession) {
    return <QuizResults session={quizSession} onRestart={restartQuiz} />
  }

  if (!quizSession) {
    return <QuizSetup onStart={startQuiz} quizType={quizType} setQuizType={setQuizType} difficulty={difficulty} setDifficulty={setDifficulty} selectedSpecies={selectedSpecies} setSelectedSpecies={setSelectedSpecies} onStartFind3D={startFind3D} onStartIdentify3D={startIdentify3D} />
  }

  if (!currentQuestion) return null

  return (
    <div className="quiz-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', height: '100%' }}>
      {/* Quiz Header */}
      <div className="quiz-header">
        <div className="quiz-progress">
          Question <strong>{questionIndex + 1}</strong> of <strong>{questions.length}</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
            <Trophy size={16} style={{ color: 'var(--color-warning)' }} />
            <span className="quiz-score">{score}</span>
          </div>
          <div style={{ width: '120px', height: '6px', background: 'var(--color-bg-tertiary)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'var(--color-accent-primary)', transition: 'width 0.3s' }} />
          </div>
        </div>
      </div>

      {/* Question Type Badge */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <span className="info-card-badge" style={{ background: 'var(--color-accent-primary-light)', color: 'var(--color-accent-primary)' }}>
          {QUIZ_TYPES.find(t => t.id === quizType)?.label}
        </span>
        <span className="info-card-badge" style={{ background: `${DIFFICULTIES.find(d => d.id === difficulty)?.color}20`, color: DIFFICULTIES.find(d => d.id === difficulty)?.color }}>
          {DIFFICULTIES.find(d => d.id === difficulty)?.label}
        </span>
        {currentQuestion.species !== 'multiple' && currentQuestion.species !== 'unknown' && (
          <span className="info-card-badge" style={{ background: 'var(--color-accent-tertiary-light)', color: 'var(--color-accent-tertiary)' }}>
            {SPECIES_LABELS[currentQuestion.species] || currentQuestion.species}
          </span>
        )}
      </div>

      {/* Question */}
      <div className="quiz-question">
        <div className="quiz-question-text">{currentQuestion.question}</div>

        {/* Mock image/model placeholder */}
        {currentQuestion.imageAsset || currentQuestion.modelView && (
          <div style={{
            aspectRatio: '16/9',
            background: 'var(--viewer-bg)',
            borderRadius: 'var(--radius-md)',
            marginTop: 'var(--space-4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}>
            <div style={{ textAlign: 'center', color: 'var(--color-text-on-dark)' }}>
              <Target size={48} style={{ marginBottom: 'var(--space-2)', opacity: 0.5 }} />
              <p>3D View: {currentQuestion.modelView || 'Standard'}</p>
              {currentQuestion.highlightedStructure && (
                <p style={{ fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-1)', color: 'var(--color-accent-primary)' }}>
                  Highlighted: {currentQuestion.highlightedStructure}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Options */}
        <div className="quiz-options">
          {currentQuestion.options.map((option, i) => (
            <button
              key={option.id}
              className={`quiz-option ${selectedAnswer === option.id ? 'selected' : ''} ${showFeedback && option.isCorrect ? 'correct' : ''} ${showFeedback && selectedAnswer === option.id && !option.isCorrect ? 'incorrect' : ''}`}
              onClick={() => handleAnswer(option.id)}
              disabled={showFeedback}
            >
              <span className="quiz-option-letter">{String.fromCharCode(65 + i)}</span>
              <span className="quiz-option-text">{option.text}</span>
              {showFeedback && option.isCorrect && <CheckCircle size={20} style={{ color: 'var(--color-success)' }} />}
              {showFeedback && selectedAnswer === option.id && !option.isCorrect && <XCircle size={20} style={{ color: 'var(--color-error)' }} />}
            </button>
          ))}
        </div>
      </div>

      {/* Feedback */}
      {showFeedback && currentQuestion && (
        <QuizFeedback
          question={currentQuestion}
          isCorrect={selectedAnswer === currentQuestion.correctAnswer}
          explanation={currentQuestion.explanation}
        />
      )}

      {/* Navigation */}
      <div className="quiz-navigation">
        <button
          className="btn btn-secondary"
          onClick={() => setQuestionIndex(Math.max(0, questionIndex - 1))}
          disabled={questionIndex === 0 || showFeedback}
        >
          <ChevronLeft size={16} /> Previous
        </button>
        <button
          className="btn btn-primary"
          onClick={nextQuestion}
          disabled={!showFeedback}
        >
          {questionIndex === questions.length - 1 ? 'Finish Exam' : 'Next Question'}
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}

function QuizSetup({ onStart, quizType, setQuizType, difficulty, setDifficulty, selectedSpecies, setSelectedSpecies, onStartFind3D, onStartIdentify3D }: {
  onStart: () => void
  quizType: QuizType
  setQuizType: (type: QuizType) => void
  difficulty: DifficultyLevel
  setDifficulty: (d: DifficultyLevel) => void
  selectedSpecies: SpeciesCategory[]
  setSelectedSpecies: React.Dispatch<React.SetStateAction<SpeciesCategory[]>>
  onStartFind3D: () => void
  onStartIdentify3D: () => void
}) {
  const toggleSpecies = (species: SpeciesCategory) => {
    setSelectedSpecies((prev: SpeciesCategory[]) => prev.includes(species) ? prev.filter((s: SpeciesCategory) => s !== species) : [...prev, species])
  }

  return (
    <div className="quiz-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
        <HelpCircle size={64} style={{ color: 'var(--color-accent-primary)', marginBottom: 'var(--space-4)' }} />
        <h2 style={{ marginBottom: 'var(--space-2)' }}>Practical Examination Mode</h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Test your veterinary anatomy knowledge with interactive quizzes covering bones, muscles, landmarks, and species comparisons.
        </p>
      </div>

      <div className="info-card" style={{ marginBottom: 'var(--space-4)' }}>
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-4)' }}>Quiz Type</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 'var(--space-3)' }}>
          {QUIZ_TYPES.map(type => (
            <button
              key={type.id}
              className={`btn ${quizType === type.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setQuizType(type.id)}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-4)' }}
            >
              <div style={{ fontSize: '24px' }}>{type.icon}</div>
              <strong>{type.label}</strong>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>{type.description}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="info-card" style={{ marginBottom: 'var(--space-4)' }}>
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-4)' }}>Difficulty Level</h3>
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          {DIFFICULTIES.map(d => (
            <button
              key={d.id}
              className={`btn ${difficulty === d.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setDifficulty(d.id)}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-4)', borderColor: difficulty === d.id ? d.color : 'var(--color-border-medium)' }}
            >
              <strong>{d.label}</strong>
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>{d.questions} questions</span>
            </button>
          ))}
        </div>
      </div>

      <div className="info-card" style={{ marginBottom: 'var(--space-4)' }}>
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-4)', display: 'flex', justifyContent: 'space-between' }}>
          Species Selection
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
            {selectedSpecies.length} selected
          </span>
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          {Object.entries(SPECIES_LABELS).map(([id, label]) => (
            <button
              key={id}
              className={`btn btn-sm ${selectedSpecies.includes(id as SpeciesCategory) ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => toggleSpecies(id as SpeciesCategory)}
              disabled={selectedSpecies.length === 1 && selectedSpecies.includes(id as SpeciesCategory)}
            >
              {label}
            </button>
          ))}
        </div>
        <p style={{ marginTop: 'var(--space-3)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
          Select at least one species. More species = more comparative questions.
        </p>
      </div>

      <div className="info-card" style={{ marginBottom: 'var(--space-4)' }}>
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-4)' }}>3D Quiz — in the viewer</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          <button
            className="btn btn-secondary"
            onClick={onStartFind3D}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-4)' }}
          >
            <Target size={24} />
            <strong>Find it in 3D</strong>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>We name a structure — you click it in the 3D view</span>
          </button>
          <button
            className="btn btn-secondary"
            onClick={onStartIdentify3D}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-4)' }}
          >
            <Zap size={24} />
            <strong>Name it in 3D</strong>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>A structure lights up — you pick its name</span>
          </button>
        </div>
        <p style={{ marginTop: 'var(--space-3)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
          Uses the species and region currently open in the viewer. 5 rounds, 10 points each.
        </p>
      </div>

      <button className="btn btn-primary btn-lg" onClick={onStart} style={{ width: '100%' }}>
        <HelpCircle size={20} /> Start Examination
      </button>
    </div>
  )
}

function QuizFeedback({ question, isCorrect, explanation }: {
  question: QuizQuestion
  isCorrect: boolean
  explanation: AnswerExplanation
}) {
  return (
    <div className={`quiz-feedback ${isCorrect ? 'correct' : 'incorrect'}`}>
      <div className="quiz-feedback-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        {isCorrect ? <CheckCircle size={20} /> : <XCircle size={20} />}
        {isCorrect ? 'Correct!' : 'Incorrect'}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-3)' }}>
        <div>
          <strong>Correct Answer:</strong> {question.options.find(o => o.id === question.correctAnswer)?.text}
        </div>
        <div>
          <strong>Explanation:</strong> {explanation.correct}
        </div>
        <div>
          <strong>Anatomical Basis:</strong> {explanation.anatomicalBasis}
        </div>
        <div>
          <strong>Key Landmark:</strong> {explanation.keyLandmark}
        </div>
        <div>
          <strong>Comparison:</strong> {explanation.comparisonWithAlternatives}
        </div>
        <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
          <BookOpen size={14} /> View in Atlas
        </button>
      </div>
    </div>
  )
}

function QuizResults({ session, onRestart }: { session: QuizSession; onRestart: () => void }) {
  const percentage = Math.round((session.score / (session.questionCount * 10)) * 100)
  const passed = percentage >= 70

  return (
    <div className="quiz-container" style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'center' }}>
      <div style={{ fontSize: '80px', marginBottom: 'var(--space-4)' }}>
        {passed ? '🎉' : '📚'}
      </div>
      <h2 style={{ marginBottom: 'var(--space-2)' }}>
        {passed ? 'Exam Passed!' : 'Keep Studying'}
      </h2>
      <div style={{ fontSize: '48px', fontWeight: 700, color: passed ? 'var(--color-success)' : 'var(--color-accent-primary)', marginBottom: 'var(--space-4)' }}>
        {percentage}%
      </div>
      <div className="info-card" style={{ marginBottom: 'var(--space-6)', textAlign: 'left' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Score</span>
          <strong>{session.score} / {session.questionCount * 10}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-2)' }}>
          <span>Correct</span>
          <strong style={{ color: 'var(--color-success)' }}>{session.questionCount - session.incorrectQuestions.length} / {session.questionCount}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-2)' }}>
          <span>Incorrect</span>
          <strong style={{ color: 'var(--color-error)' }}>{session.incorrectQuestions.length}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-2)' }}>
          <span>Type</span>
          <strong>{QUIZ_TYPES.find(t => t.id === session.type)?.label}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-2)' }}>
          <span>Difficulty</span>
          <strong>{DIFFICULTIES.find(d => d.id === session.difficulty)?.label}</strong>
        </div>
      </div>

      {session.incorrectQuestions.length > 0 && (
        <div className="info-card" style={{ marginBottom: 'var(--space-4)', textAlign: 'left' }}>
          <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>Review Incorrect Questions</h3>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-3)' }}>
            Click any question to review it in the atlas.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {session.incorrectQuestions.slice(0, 5).map((qId, i) => (
              <button key={qId} className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start' }}>
                Review Question {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
        <button className="btn btn-primary btn-lg" onClick={onRestart} style={{ flex: 1 }}>
          <RotateCcw size={18} /> Try Again
        </button>
        <button className="btn btn-secondary btn-lg" onClick={onRestart} style={{ flex: 1 }}>
          <Settings size={18} /> Change Settings
        </button>
      </div>
    </div>
  )
}
