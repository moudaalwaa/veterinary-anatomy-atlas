interface LoadingOverlayProps {
  message?: string
  progress?: number
}

export function LoadingOverlay({ message = 'Loading anatomical data...', progress }: LoadingOverlayProps) {
  return (
    <div className="loading-overlay" role="status" aria-live="polite" aria-label={message}>
      <div className="loading-spinner" />
      <p className="loading-text">{message}</p>
      {progress !== undefined && (
        <div style={{ width: '200px', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              background: 'var(--color-accent-primary)',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      )}
    </div>
  )
}
