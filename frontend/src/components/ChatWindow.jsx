// ChatWindow.jsx
// The main chat interface — message list + input bar
// Reads and writes to Zustand store

import { useState, useRef, useEffect } from 'react'
import useDocuStore from '../store/useDocuStore'
import MessageBubble from './MessageBubble'

const SUGGESTED = [
  'What are the key risks in the project report?',
  'Which tasks are delayed and who is responsible?',
  'What is the code review policy?',
  'How is Sara Khan performing compared to others?',
]

const TypingIndicator = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '4px 0' }}>
    <div style={{
      width: '32px', height: '32px', borderRadius: '50%',
      background: 'var(--bg-elevated)', border: '1px solid var(--bg-border)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '14px', flexShrink: 0,
    }}>🤖</div>
    <div style={{
      padding: '12px 16px',
      background: 'var(--bg-elevated)',
      border: '1px solid var(--bg-border)',
      borderRadius: 'var(--radius-sm) var(--radius-lg) var(--radius-lg) var(--radius-lg)',
      display: 'flex', gap: '6px', alignItems: 'center',
    }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: '7px', height: '7px', borderRadius: '50%',
          background: 'var(--accent)',
          animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
    </div>
  </div>
)

export default function ChatWindow() {
  const { messages, isLoading, sendMessage } = useDocuStore()
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSend = () => {
    if (!input.trim() || isLoading) return
    sendMessage(input.trim())
    setInput('')
    textareaRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      height: '100vh', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '20px 28px',
        borderBottom: '1px solid var(--bg-border)',
        background: 'var(--bg-surface)',
        display: 'flex', alignItems: 'center', gap: '12px',
        flexShrink: 0,
      }}>
        <div style={{
          width: '8px', height: '8px', borderRadius: '50%',
          background: 'var(--green)',
          boxShadow: '0 0 8px var(--green)',
        }} />
        <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>
          Ask anything about your documents & database
        </span>
      </div>

      {/* Messages area */}
      <div style={{
        flex: 1, overflowY: 'auto',
        padding: '28px',
        display: 'flex', flexDirection: 'column', gap: '20px',
      }}>
        {/* Empty state */}
        {messages.length === 0 && !isLoading && (
          <div style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: '32px', paddingTop: '60px'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '28px', color: 'var(--text-primary)',
                marginBottom: '8px', fontWeight: 500,
              }}>
                What would you like to know?
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                Ask about your documents, database records, or both together
              </div>
            </div>

            {/* Suggested questions */}
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr',
              gap: '10px', maxWidth: '600px', width: '100%',
            }}>
              {SUGGESTED.map((q, i) => (
                <button key={i} onClick={() => sendMessage(q)} style={{
                  padding: '12px 14px',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--bg-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-secondary)', fontSize: '13px',
                  textAlign: 'left', lineHeight: 1.4,
                  transition: 'all 0.2s', cursor: 'pointer',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--accent-dim)'
                  e.currentTarget.style.color = 'var(--text-primary)'
                  e.currentTarget.style.background = 'var(--bg-hover)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--bg-border)'
                  e.currentTarget.style.color = 'var(--text-secondary)'
                  e.currentTarget.style.background = 'var(--bg-elevated)'
                }}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {/* Typing indicator */}
        {isLoading && <TypingIndicator />}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div style={{
        padding: '20px 28px',
        borderTop: '1px solid var(--bg-border)',
        background: 'var(--bg-surface)',
        flexShrink: 0,
      }}>
        <div style={{
          display: 'flex', gap: '12px', alignItems: 'flex-end',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--bg-border)',
          borderRadius: 'var(--radius-lg)',
          padding: '12px 16px',
          transition: 'border-color 0.2s',
        }}
        onFocus={e => e.currentTarget.style.borderColor = 'var(--accent-dim)'}
        onBlur={e => e.currentTarget.style.borderColor = 'var(--bg-border)'}
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your documents or data..."
            rows={1}
            style={{
              flex: 1, background: 'transparent',
              border: 'none', color: 'var(--text-primary)',
              fontSize: '14px', resize: 'none',
              lineHeight: 1.6, maxHeight: '120px',
              overflowY: 'auto',
            }}
            onInput={e => {
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            style={{
              width: '36px', height: '36px', borderRadius: 'var(--radius-md)',
              background: input.trim() && !isLoading ? 'var(--accent)' : 'var(--bg-border)',
              color: input.trim() && !isLoading ? '#fff' : 'var(--text-muted)',
              fontSize: '16px', flexShrink: 0,
              transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
            {isLoading ? '⏳' : '↑'}
          </button>
        </div>
        <div style={{
          fontSize: '11px', color: 'var(--text-muted)',
          marginTop: '8px', paddingLeft: '4px'
        }}>
          Enter to send · Shift+Enter for new line
        </div>
      </div>
    </div>
  )
}
