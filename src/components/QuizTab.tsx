import React, { useState } from 'react'
import { HelpCircle, Trophy, RotateCcw, ChevronLeft, ChevronRight, CheckCircle, XCircle, BookOpen, Target, Zap, Filter, Settings } from 'lucide-react'
import { useAppStore } from '../store/appStore'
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
  const [quizType, setQuizType] = useState<QuizType>('mixed')
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('beginner')
  const [selectedSpecies, setSelectedSpecies] = useState<SpeciesCategory[]>(['equine', 'bovine', 'canine'])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [showResults, setShowResults] = useState(false)

  // Generate mock questions
  const generateQuestions = (type: QuizType, diff: DifficultyLevel, species: SpeciesCategory[], count: number): QuizQuestion[] => {
    const questions: QuizQuestion[] = []
    const questionTemplates = getQuestionTemplates(type)

    for (let i = 0; i < count; i++) {
      const template = questionTemplates[i % questionTemplates.length]
      questions.push({
        ...template,
        id: `quiz-${type}-${diff}-${i}`,
        difficulty: diff,
        species: species.length === 1 ? species[0] : 'multiple',
      })
    }
    return questions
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

  if (showResults && quizSession) {
    return <QuizResults session={quizSession} onRestart={restartQuiz} />
  }

  if (!quizSession) {
    return <QuizSetup onStart={startQuiz} quizType={quizType} setQuizType={setQuizType} difficulty={difficulty} setDifficulty={setDifficulty} selectedSpecies={selectedSpecies} setSelectedSpecies={setSelectedSpecies} />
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

function QuizSetup({ onStart, quizType, setQuizType, difficulty, setDifficulty, selectedSpecies, setSelectedSpecies }: {
  onStart: () => void
  quizType: QuizType
  setQuizType: (type: QuizType) => void
  difficulty: DifficultyLevel
  setDifficulty: (d: DifficultyLevel) => void
  selectedSpecies: SpeciesCategory[]
  setSelectedSpecies: React.Dispatch<React.SetStateAction<SpeciesCategory[]>>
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

function getQuestionTemplates(type: QuizType) {
  const templates: Record<QuizType, QuizQuestion[]> = {
    bone_identification: [
      { id: '', type: 'bone_identification', difficulty: 'beginner', species: 'multiple', question: 'Which bone is highlighted in the image?', imageAsset: '', modelView: 'lateral', highlightedStructure: 'scapula', options: [
        { id: 'a', text: 'Scapula', isCorrect: true },
        { id: 'b', text: 'Humerus', isCorrect: false },
        { id: 'c', text: 'Radius', isCorrect: false },
        { id: 'd', text: 'Ulna', isCorrect: false },
      ], correctAnswer: 'a', explanation: { correct: 'The scapula is the flat, triangular bone of the shoulder girdle.', anatomicalBasis: 'Flat triangular shape with prominent spine', keyLandmark: 'Scapular spine', comparisonWithAlternatives: 'Humerus is long bone of arm; radius/ulna are forearm bones', atlasLink: '' }, relatedStructures: [], tags: [] },
      { id: '', type: 'bone_identification', difficulty: 'beginner', species: 'multiple', question: 'Identify this long bone of the brachium.', imageAsset: '', modelView: 'cranial', highlightedStructure: 'humerus', options: [
        { id: 'a', text: 'Radius', isCorrect: false },
        { id: 'b', text: 'Humerus', isCorrect: true },
        { id: 'c', text: 'Ulna', isCorrect: false },
        { id: 'd', text: 'Metacarpal', isCorrect: false },
      ], correctAnswer: 'b', explanation: { correct: 'The humerus is the single long bone of the brachium (arm).', anatomicalBasis: 'Proximal head, greater/lesser tubercles, distal condyles', keyLandmark: 'Greater tubercle', comparisonWithAlternatives: 'Radius/ulna are in antebrachium', atlasLink: '' }, relatedStructures: [], tags: [] },
    ],
    muscle_identification: [
      { id: '', type: 'muscle_identification', difficulty: 'beginner', species: 'multiple', question: 'Which muscle originates from the supraspinous fossa?', imageAsset: '', modelView: 'lateral', highlightedStructure: 'supraspinatus', options: [
        { id: 'a', text: 'Infraspinatus', isCorrect: false },
        { id: 'b', text: 'Supraspinatus', isCorrect: true },
        { id: 'c', text: 'Subscapularis', isCorrect: false },
        { id: 'd', text: 'Deltoideus', isCorrect: false },
      ], correctAnswer: 'b', explanation: { correct: 'Supraspinatus originates from the supraspinous fossa of the scapula.', anatomicalBasis: 'Origin: supraspinous fossa; Insertion: greater tubercle of humerus', keyLandmark: 'Supraspinous fossa', comparisonWithAlternatives: 'Infraspinatus from infraspinous fossa; Subscapularis from subscapular fossa', atlasLink: '' }, relatedStructures: [], tags: [] },
    ],
    landmark_identification: [
      { id: '', type: 'landmark_identification', difficulty: 'beginner', species: 'multiple', question: 'What is the name of the prominent ridge on the lateral surface of the scapula?', imageAsset: '', modelView: 'lateral', highlightedStructure: 'scapular-spine', options: [
        { id: 'a', text: 'Scapular spine', isCorrect: true },
        { id: 'b', text: 'Acromion', isCorrect: false },
        { id: 'c', text: 'Glenoid cavity', isCorrect: false },
        { id: 'd', text: 'Neck of scapula', isCorrect: false },
      ], correctAnswer: 'a', explanation: { correct: 'The scapular spine divides the lateral surface into supraspinous and infraspinous fossae.', anatomicalBasis: 'Runs transversely across lateral surface', keyLandmark: 'Scapular spine', comparisonWithAlternatives: 'Acromion is distal end of spine; glenoid cavity is articular surface', atlasLink: '' }, relatedStructures: [], tags: [] },
    ],
    left_right_determination: [
      { id: '', type: 'left_right_determination', difficulty: 'intermediate', species: 'multiple', question: 'This scapula is viewed from its lateral surface. The glenoid cavity faces caudoventrally. Is this a left or right scapula?', imageAsset: '', modelView: 'lateral', highlightedStructure: 'scapula', options: [
        { id: 'a', text: 'Left', isCorrect: true },
        { id: 'b', text: 'Right', isCorrect: false },
      ], correctAnswer: 'a', explanation: { correct: 'On the lateral view, the glenoid cavity faces caudoventrally on the left scapula.', anatomicalBasis: 'Glenoid cavity orientation determines laterality', keyLandmark: 'Glenoid cavity orientation', comparisonWithAlternatives: 'Right scapula glenoid faces caudoventrally but on opposite side', atlasLink: '' }, relatedStructures: [], tags: [] },
    ],
    species_identification: [
      { id: '', type: 'species_identification', difficulty: 'intermediate', species: 'multiple', question: 'This metacarpal arrangement shows fused third and fourth metacarpals with two accessory dewclaws. Which species?', imageAsset: '', modelView: 'dorsal', highlightedStructure: 'mc3', options: [
        { id: 'a', text: 'Horse', isCorrect: false },
        { id: 'b', text: 'Cattle', isCorrect: true },
        { id: 'c', text: 'Dog', isCorrect: false },
        { id: 'd', text: 'Pig', isCorrect: false },
      ], correctAnswer: 'b', explanation: { correct: 'Cattle have fused MC III+IV (cannon bone) with accessory digits II and V as dewclaws.', anatomicalBasis: 'Fused principal metacarpals; two accessory digits', keyLandmark: 'Fused MC III+IV', comparisonWithAlternatives: 'Horse has single MC III with splint bones; Dog has 5 separate MCs; Pig has 4 separate MCs', atlasLink: '' }, relatedStructures: [], tags: [] },
    ],
    comparative_anatomy: [
      { id: '', type: 'comparative_anatomy', difficulty: 'advanced', species: 'multiple', question: 'Which species has a complete, independent ulna that allows pronation/supination?', imageAsset: '', modelView: 'cranial', highlightedStructure: 'ulna', options: [
        { id: 'a', text: 'Horse', isCorrect: false },
        { id: 'b', text: 'Cattle', isCorrect: false },
        { id: 'c', text: 'Dog', isCorrect: true },
        { id: 'd', text: 'Camel', isCorrect: false },
      ], correctAnswer: 'c', explanation: { correct: 'Dogs have a complete ulna separate from the radius, allowing full pronation/supination.', anatomicalBasis: 'Separate radius and ulna; proximal and distal radioulnar joints', keyLandmark: 'Independent ulna with radial notch', comparisonWithAlternatives: 'Horse/camel: ulna fused to radius; Ruminants: ulna complete but limited rotation', atlasLink: '' }, relatedStructures: [], tags: [] },
    ],
    anatomical_orientation: [
      { id: '', type: 'anatomical_orientation', difficulty: 'beginner', species: 'multiple', question: 'On the humerus, the radial groove is located on which surface?', imageAsset: '', modelView: 'caudal', highlightedStructure: 'radial-groove', options: [
        { id: 'a', text: 'Cranial', isCorrect: false },
        { id: 'b', text: 'Caudal', isCorrect: true },
        { id: 'c', text: 'Medial', isCorrect: false },
        { id: 'd', text: 'Lateral', isCorrect: false },
      ], correctAnswer: 'b', explanation: { correct: 'The radial groove (spiral groove) runs diagonally across the caudal surface of the humeral shaft.', anatomicalBasis: 'Courses caudolaterally on humeral shaft', keyLandmark: 'Radial groove', comparisonWithAlternatives: 'Deltoid tuberosity is lateral; intertubercular groove is proximal cranial', atlasLink: '' }, relatedStructures: [], tags: [] },
    ],
    mixed: [],
  }

  return templates[type] || templates.mixed
}