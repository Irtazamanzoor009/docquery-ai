// MessageBubble.jsx
// Renders a single chat message — user or assistant
// Uses react-markdown to render Gemini's formatted responses

import ReactMarkdown from 'react-markdown'

const formatTime = (date) =>
  new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user'
  const isError = message.isError

  return (
    <div style={{
      display: 'flex',
      flexDirection: isUser ? 'row-reverse' : 'row',
      alignItems: 'flex-start',
      gap: '12px',
      maxWidth: '100%',
      animation: 'fadeSlideIn 0.25s ease-out',
    }}>
      {/* Avatar */}
      <div style={{
        width: '32px', height: '32px', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '14px', flexShrink: 0,
        background: isUser ? 'var(--accent-dim)' : isError ? 'var(--red-dim)' : 'var(--bg-elevated)',
        border: `1px solid ${isUser ? 'var(--accent-dim)' : isError ? 'var(--red)' : 'var(--bg-border)'}`,
        marginTop: '2px',
      }}>
        {isUser ? '👤' : isError ? '⚠' : '🤖'}
      </div>

      {/* Bubble */}
      <div style={{ maxWidth: '75%', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{
          padding: '12px 16px',
          borderRadius: isUser
            ? 'var(--radius-lg) var(--radius-sm) var(--radius-lg) var(--radius-lg)'
            : 'var(--radius-sm) var(--radius-lg) var(--radius-lg) var(--radius-lg)',
          background: isUser
            ? 'var(--accent-dim)'
            : isError ? 'var(--red-dim)' : 'var(--bg-elevated)',
          border: `1px solid ${isUser ? 'var(--accent-dim)' : isError ? 'var(--red)' : 'var(--bg-border)'}`,
          color: isUser ? '#c9deff' : isError ? 'var(--red)' : 'var(--text-primary)',
          fontSize: '14px', lineHeight: 1.7,
        }}>
          {isUser ? (
            <span>{message.content}</span>
          ) : (
            <div className="markdown-body">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {/* Sources */}
        {message.sources && message.sources.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', paddingLeft: '2px' }}>
            {[...new Set(message.sources)].map((src, i) => (
              <span key={i} style={{
                padding: '3px 8px', borderRadius: '20px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--bg-border)',
                fontSize: '11px', color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
              }}>
                📄 {src}
              </span>
            ))}
            {message.dbQueried && (
              <span style={{
                padding: '3px 8px', borderRadius: '20px',
                background: 'var(--green-dim)',
                border: '1px solid var(--green)',
                fontSize: '11px', color: 'var(--green)',
                fontFamily: 'var(--font-mono)',
              }}>
                🗄 database
              </span>
            )}
          </div>
        )}

        {/* Timestamp */}
        <div style={{
          fontSize: '11px', color: 'var(--text-muted)',
          paddingLeft: '2px',
          textAlign: isUser ? 'right' : 'left'
        }}>
          {formatTime(message.timestamp)}
        </div>
      </div>
    </div>
  )
}
