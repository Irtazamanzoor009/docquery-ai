import React from 'react'
import useStore from '../store/useStore'

export default function Navbar() {
  const { messages, toggleSidebar, sidebarOpen, sessionId } = useStore()
  const msgCount = messages.filter(m => m.role === 'user').length

  return (
    <header style={styles.navbar}>
      <div style={styles.left}>
        <button style={styles.menuBtn} onClick={toggleSidebar} title="Toggle sidebar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            {sidebarOpen
              ? <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              : <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            }
          </svg>
        </button>
        <div style={styles.breadcrumb}>
          <span style={styles.breadcrumbRoot}>DocuQuery AI</span>
          <span style={styles.breadcrumbSep}>/</span>
          <span style={styles.breadcrumbCurrent}>Chat</span>
        </div>
      </div>

      <div style={styles.right}>
        {msgCount > 0 && (
          <div style={styles.badge}>
            {msgCount} {msgCount === 1 ? 'question' : 'questions'} this session
          </div>
        )}
        <div style={styles.statusDot} title="Backend connected" />
      </div>
    </header>
  )
}

const styles = {
  navbar: {
    height: 52,
    background: 'var(--bg-surface)',
    borderBottom: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 20px',
    flexShrink: 0,
  },
  left: {
    display: 'flex', alignItems: 'center', gap: 12,
  },
  menuBtn: {
    background: 'var(--bg-raised)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-secondary)',
    width: 32, height: 32,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  breadcrumb: {
    display: 'flex', alignItems: 'center', gap: 6,
    fontFamily: 'var(--font-mono)', fontSize: 12,
  },
  breadcrumbRoot: {
    color: 'var(--text-muted)',
  },
  breadcrumbSep: {
    color: 'var(--border-light)',
  },
  breadcrumbCurrent: {
    color: 'var(--text-secondary)',
  },
  right: {
    display: 'flex', alignItems: 'center', gap: 12,
  },
  badge: {
    fontSize: 11,
    fontFamily: 'var(--font-mono)',
    color: 'var(--accent)',
    background: 'var(--accent-glow)',
    border: '1px solid var(--accent-dim)',
    borderRadius: 4,
    padding: '2px 8px',
  },
  statusDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: 'var(--green)',
    boxShadow: '0 0 0 2px var(--green-dim)',
  },
}
