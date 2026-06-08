import { useEffect, useRef } from 'react'
import { Trash2, Sparkles } from 'lucide-react'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import useDocuStore from '../store/useDocuStore'

export default function ChatArea() {
  const { messages, isQuerying, clearChat } = useDocuStore()
  const bottomRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isQuerying])

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>DocuQuery AI</h1>
          <p style={styles.headerSub}>Ask questions across documents and your database</p>
        </div>
        {messages.length > 0 && (
          <button style={styles.clearBtn} onClick={clearChat}>
            <Trash2 size={13} />
            Clear chat
          </button>
        )}
      </div>

      {/* Messages */}
      <div style={styles.messages}>
        {messages.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>
              <Sparkles size={28} color="var(--accent)" />
            </div>
            <h2 style={styles.emptyTitle}>What would you like to know?</h2>
            <p style={styles.emptySub}>
              Ask questions about uploaded documents or your project database.<br />
              Try one of the suggestions below.
            </p>
          </div>
        ) : (
          <div style={styles.messageList}>
            {messages.map(msg => (
              <ChatMessage key={msg.id} message={msg} />
            ))}

            {/* Typing indicator */}
            {isQuerying && (
              <div style={styles.typingRow}>
                <div style={styles.typingAvatar}>
                  <span style={styles.typingAvatarText}>DQ</span>
                </div>
                <div style={styles.typingBubble}>
                  <span style={{ ...styles.typingDot, animationDelay: '0ms' }} />
                  <span style={{ ...styles.typingDot, animationDelay: '180ms' }} />
                  <span style={{ ...styles.typingDot, animationDelay: '360ms' }} />
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <ChatInput />
    </div>
  )
}

const styles = {
  wrapper: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    overflow: 'hidden',
    background: 'var(--bg)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 28px 16px',
    borderBottom: '1px solid var(--border)',
    background: 'var(--bg-2)',
    flexShrink: 0,
  },
  headerTitle: {
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    fontSize: 20,
    color: 'var(--text-1)',
    letterSpacing: '-0.3px',
  },
  headerSub: {
    fontSize: 12,
    color: 'var(--text-3)',
    marginTop: 2,
  },
  clearBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 12px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-4)',
    border: '1px solid var(--border)',
    color: 'var(--text-3)',
    fontSize: 12,
    transition: 'all 0.15s',
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px 28px',
  },
  messageList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  empty: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: 40,
    gap: 14,
    animation: 'fadeIn 0.5s ease',
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    background: 'var(--accent-glow)',
    border: '1px solid var(--accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emptyTitle: {
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    fontSize: 22,
    color: 'var(--text-1)',
  },
  emptySub: {
    fontSize: 14,
    color: 'var(--text-3)',
    lineHeight: 1.7,
    maxWidth: 420,
  },
  typingRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    animation: 'fadeUp 0.25s ease',
  },
  typingAvatar: {
    width: 30,
    height: 30,
    borderRadius: 8,
    background: 'var(--accent-glow-strong)',
    border: '1px solid var(--accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  typingAvatarText: {
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    fontSize: 10,
    color: 'var(--accent-2)',
  },
  typingBubble: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    background: 'var(--bg-3)',
    border: '1px solid var(--border)',
    borderRadius: '4px 14px 14px 14px',
    padding: '14px 18px',
  },
  typingDot: {
    display: 'inline-block',
    width: 7,
    height: 7,
    borderRadius: '50%',
    background: 'var(--accent)',
    animation: 'pulse 1.2s ease-in-out infinite',
  },
}
