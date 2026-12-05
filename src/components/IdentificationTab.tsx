import { useState } from 'react'
import { Compass, RotateCcw, CheckCircle, XCircle, AlertCircle, BookOpen, Target, Zap, RefreshCw } from 'lucide-react'
import { BoneData, LeftRightProcedure, IdentificationStep, SpeciesCategory } from '../types/anatomy'

interface IdentificationTabProps {
  structure: BoneData | null
}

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

const STEP_ICONS = {
  identify: Target,
  proximal: RotateCcw,
  cranial: Compass,
  medial: Compass,
  orient: RotateCcw,
  articulate: BookOpen,
  confirm: CheckCircle,
}

export function IdentificationTab({ structure }: IdentificationTabProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [testMode, setTestMode] = useState(false)
  const [testAnswer, setTestAnswer] = useState<'left' | 'right' | null>(null)
  const [testResult, setTestResult] = useState<'correct' | 'incorrect' | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)

  if (!structure) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🔄</div>
        <h3 className="empty-state-title">Select a Bone</h3>
        <p className="empty-state-text">
          Click on a bone to learn how to determine whether it's from the left or right side.
          Each bone has a systematic identification procedure with species-specific landmarks.
        </p>
      </div>
    )
  }

  const procedure = structure.leftRightIdentification
  const species = structure.species
  const speciesName = SPECIES_LABELS[species] || species

  // Mock test bone orientation - in production this would be a 3D model in random orientation
  const testOrientations = [
    { view: 'cranial', rotation: [0, 0, 0] },
    { view: 'caudal', rotation: [0, Math.PI, 0] },
    { view: 'lateral', rotation: [0, Math.PI/2, 0] },
    { view: 'medial', rotation: [0, -Math.PI/2, 0] },
    { view: 'proximal', rotation: [-Math.PI/2, 0, 0] },
    { view: 'distal', rotation: [Math.PI/2, 0, 0] },
  ]
  const [testOrientation, setTestOrientation] = useState(testOrientations[0])

  // The correct side is randomized per question (previously hardcoded
  // to 'left', so the test always expected the same answer).
  const [correctSide, setCorrectSide] = useState<'left' | 'right'>(
    () => (Math.random() < 0.5 ? 'left' : 'right'),
  )

  const handleTestAnswer = (answer: 'left' | 'right') => {
    setTestAnswer(answer)
    setTestResult(answer === correctSide ? 'correct' : 'incorrect')
    setShowExplanation(true)
  }

  const resetTest = () => {
    setTestAnswer(null)
    setTestResult(null)
    setShowExplanation(false)
    setCorrectSide(Math.random() < 0.5 ? 'left' : 'right')
    setTestOrientation(testOrientations[Math.floor(Math.random() * testOrientations.length)])
    setCurrentStep(0)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Header */}
      <div className="info-card">
        <div className="info-card-header">
          <div>
            <h2 className="info-card-title" style={{ margin: 0 }}>
              Left vs Right Identification
            </h2>
            <p style={{ margin: 'var(--space-1) 0 0', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
              {structure.commonName} • {speciesName}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <button className={`btn btn-sm ${testMode ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTestMode(!testMode)}>
              {testMode ? <BookOpen size={14} /> : <Zap size={14} />}
              {testMode ? 'Guide' : 'Test Yourself'}
            </button>
          </div>
        </div>
      </div>

      {testMode ? (
        <TestModeView
          structure={structure}
          procedure={procedure}
          speciesName={speciesName}
          testOrientation={testOrientation}
          testAnswer={testAnswer}
          testResult={testResult}
          showExplanation={showExplanation}
          correctSide={correctSide}
          onAnswer={handleTestAnswer}
          onReset={resetTest}
        />
      ) : (
        <GuideModeView
          structure={structure}
          procedure={procedure}
          speciesName={speciesName}
          currentStep={currentStep}
          setCurrentStep={setCurrentStep}
        />
      )}
    </div>
  )
}

function GuideModeView({ structure, procedure, speciesName, currentStep, setCurrentStep }: {
  structure: BoneData
  procedure: LeftRightProcedure
  speciesName: string
  currentStep: number
  setCurrentStep: (step: number) => void
}) {
  const steps = procedure.steps

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Progress */}
      <div className="info-card" style={{ padding: 'var(--space-3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
          <span style={{ fontWeight: 600 }}>Identification Procedure</span>
          <div style={{ flex: 1, height: '4px', background: 'var(--color-bg-tertiary)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: `${((currentStep + 1) / steps.length) * 100}%`, height: '100%', background: 'var(--color-accent-primary)', transition: 'width 0.3s' }} />
          </div>
          <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>
            Step {currentStep + 1} of {steps.length}
          </span>
        </div>

        {/* Current Step */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {steps.map((step, index) => (
            <IdentificationStepCard
              key={step.step}
              step={step}
              index={index}
              isCurrent={index === currentStep}
              isCompleted={index < currentStep}
              onClick={() => setCurrentStep(index)}
            />
          ))}
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-4)' }}>
          <button
            className="btn btn-secondary"
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
          >
            <RotateCcw size={16} /> Previous
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
            disabled={currentStep === steps.length - 1}
          >
            Next <RotateCcw size={16} style={{ transform: 'rotate(180deg)' }} />
          </button>
        </div>
      </div>

      {/* Decisive Landmarks */}
      <div className="info-card">
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>
          <Target size={16} style={{ marginRight: 'var(--space-2)' }} />
          Decisive Landmarks for {speciesName}
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          {procedure.decisiveLandmarks.map((landmark, i) => (
            <span key={i} className="info-card-badge" style={{ fontSize: 'var(--font-size-xs)' }}>
              {landmark}
            </span>
          ))}
        </div>
      </div>

      {/* Common Mistakes */}
      {procedure.commonMistakes.length > 0 && (
        <div className="info-card" style={{ borderLeft: '3px solid var(--color-error)' }}>
          <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <AlertCircle size={16} style={{ color: 'var(--color-error)' }} />
            Common Mistakes to Avoid
          </h3>
          <ul className="info-card-list">
            {procedure.commonMistakes.map((mistake, i) => (
              <li key={i}>{mistake}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Species-Specific Notes */}
      {procedure.speciesSpecificNotes[structure.species as SpeciesCategory] && (
        <div className="info-card" style={{ borderLeft: '3px solid var(--color-accent-primary)' }}>
          <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>
            Species-Specific Notes ({speciesName})
          </h3>
          <p className="info-card-content">{procedure.speciesSpecificNotes[structure.species as SpeciesCategory]}</p>
        </div>
      )}

      {/* Limitations */}
      {procedure.limitations && (
        <div className="info-card" style={{ borderLeft: '3px solid var(--color-warning)' }}>
          <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <AlertCircle size={16} style={{ color: 'var(--color-warning)' }} />
            Limitations
          </h3>
          <p className="info-card-content">{procedure.limitations}</p>
        </div>
      )}
    </div>
  )
}

function IdentificationStepCard({ step, isCurrent, isCompleted, onClick }: {
  step: IdentificationStep
  index: number
  isCurrent: boolean
  isCompleted: boolean
  onClick: () => void
}) {
  const Icon = STEP_ICONS[step.step.toString() as keyof typeof STEP_ICONS] || Target

  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 'var(--space-3)',
        padding: 'var(--space-3)',
        background: isCurrent ? 'var(--color-accent-primary-light)' : 'var(--color-bg-primary)',
        border: isCurrent ? '2px solid var(--color-accent-primary)' : '1px solid var(--color-border-light)',
        borderRadius: 'var(--radius-md)',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all var(--transition-fast)',
        opacity: isCompleted ? 0.7 : 1,
      }}
    >
      <div style={{
        width: '32px', height: '32px', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        background: isCompleted ? 'var(--color-success)' : isCurrent ? 'var(--color-accent-primary)' : 'var(--color-bg-tertiary)',
        color: isCompleted || isCurrent ? 'white' : 'var(--color-text-muted)',
      }}>
        {isCompleted ? <CheckCircle size={16} /> : <Icon size={16} />}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', marginBottom: 'var(--space-1)' }}>
          Step {step.step}: {step.instruction}
        </div>
        <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
          <strong>Anatomical basis:</strong> {step.anatomicalBasis}
        </div>
        <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
          <strong>Visual cue:</strong> {step.visualCue}
        </div>
      </div>
    </button>
  )
}

function TestModeView({ structure, procedure, speciesName, testOrientation, testAnswer, testResult, showExplanation, correctSide, onAnswer, onReset }: {
  structure: BoneData
  procedure: LeftRightProcedure
  speciesName: string
  testOrientation: any
  testAnswer: 'left' | 'right' | null
  testResult: 'correct' | 'incorrect' | null
  showExplanation: boolean
  correctSide: 'left' | 'right'
  onAnswer: (answer: 'left' | 'right') => void
  onReset: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Test Bone Viewer */}
      <div className="info-card" style={{ padding: 'var(--space-4)' }}>
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>
          Identify This Bone
        </h3>
        <p className="info-card-content" style={{ marginBottom: 'var(--space-4)' }}>
          View: <strong>{testOrientation.view}</strong> • Species: <strong>{speciesName}</strong> • Bone: <strong>{structure.commonName}</strong>
        </p>

        {/* Mock 3D viewer placeholder */}
        <div style={{
          aspectRatio: '1',
          background: 'var(--viewer-bg)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            width: '120px', height: '120px',
            background: 'linear-gradient(135deg, #f5f0e8 0%, #e8e0d8 100%)',
            borderRadius: 'var(--radius-md)',
            transform: `rotateX(${testOrientation.rotation[0] * 57}deg) rotateY(${testOrientation.rotation[1] * 57}deg) rotateZ(${testOrientation.rotation[2] * 57}deg)`,
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
          }} />
          <div style={{ position: 'absolute', bottom: 'var(--space-3)', left: 'var(--space-3)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
            Drag to rotate (mock)
          </div>
        </div>

        {/* Answer Buttons */}
        <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-4)', flexWrap: 'wrap' }}>
          <button
            className={`btn btn-lg ${testAnswer === 'left' ? 'btn-primary' : 'btn-secondary'} ${testResult === 'correct' && testAnswer === 'left' ? 'btn-success' : testResult === 'incorrect' && testAnswer === 'left' ? 'btn-danger' : ''}`}
            onClick={() => !testResult && onAnswer('left')}
            disabled={!!testResult}
            style={{ flex: 1, minWidth: '120px' }}
          >
            <RotateCcw size={20} style={{ transform: 'rotate(90deg)' }} />
            Left Side
          </button>
          <button
            className={`btn btn-lg ${testAnswer === 'right' ? 'btn-primary' : 'btn-secondary'} ${testResult === 'correct' && testAnswer === 'right' ? 'btn-success' : testResult === 'incorrect' && testAnswer === 'right' ? 'btn-danger' : ''}`}
            onClick={() => !testResult && onAnswer('right')}
            disabled={!!testResult}
            style={{ flex: 1, minWidth: '120px' }}
          >
            <RotateCcw size={20} style={{ transform: 'rotate(-90deg)' }} />
            Right Side
          </button>
        </div>

        {/* Result Feedback */}
        {testResult && (
          <div className={`quiz-feedback ${testResult}`} style={{ marginTop: 'var(--space-4)' }}>
            <div className="quiz-feedback-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              {testResult === 'correct' ? <CheckCircle size={20} /> : <XCircle size={20} />}
              {testResult === 'correct' ? 'Correct!' : 'Incorrect'}
            </div>
            <p className="quiz-feedback-explanation">
              This is a <strong>{correctSide}</strong> {structure.commonName.toLowerCase()}.
              The key landmark is the <strong>{procedure.decisiveLandmarks[0] || 'articular surface orientation'}</strong>.
            </p>
          </div>
        )}

        {showExplanation && testResult && (
          <div className="info-card" style={{ marginTop: 'var(--space-4)', borderLeft: '3px solid var(--color-accent-primary)' }}>
            <h4 style={{ marginBottom: 'var(--space-2)' }}>Anatomical Explanation</h4>
            <div style={{ fontSize: 'var(--font-size-sm)', lineHeight: 'var(--line-height-relaxed)' }}>
              <p><strong>Orientation:</strong> The {testOrientation.view} view shows the {procedure.decisiveLandmarks[0] || 'key landmark'} oriented toward the {correctSide} side.</p>
              <p><strong>Procedure:</strong> {procedure.steps.map(s => s.instruction).join(' → ')}</p>
              <p><strong>Confirming landmark:</strong> {procedure.decisiveLandmarks[1] || 'Secondary articular surface'}</p>
            </div>
          </div>
        )}

        <button className="btn btn-secondary" onClick={onReset} style={{ marginTop: 'var(--space-4)' }}>
          <RefreshCw size={16} /> New Question
        </button>
      </div>

      {/* Quick Reference */}
      <div className="info-card">
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>Quick Reference</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 'var(--space-3)' }}>
          <div>
            <strong>Proximal:</strong> {structure.description?.proximalEnd || '—'}
          </div>
          <div>
            <strong>Distal:</strong> {structure.description?.distalEnd || '—'}
          </div>
          <div>
            <strong>Cranial:</strong> {structure.description?.surfaces?.cranial || '—'}
          </div>
          <div>
            <strong>Caudal:</strong> {structure.description?.surfaces?.caudal || '—'}
          </div>
          <div>
            <strong>Medial:</strong> {structure.description?.surfaces?.medial || '—'}
          </div>
          <div>
            <strong>Lateral:</strong> {structure.description?.surfaces?.lateral || '—'}
          </div>
        </div>
      </div>
    </div>
  )
}