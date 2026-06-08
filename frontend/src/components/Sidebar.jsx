// Sidebar.jsx
// Left panel: app branding, navigation tabs, session info

import useDocuStore from '../store/useDocuStore'

const NavItem = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} style={{
    display: 'flex', alignItems: 'center', gap: '10px',
    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)',
    background: active ? 'var(--accent-glow)' : 'transparent',
    border: active ? '1px solid var(--accent-dim)' : '1px solid transparent',
    color: active ? 'var(--accent)' : 'var(--text-secondary)',
    fontSize: '14px', fontWeight: active ? 500 : 400,
    transition: 'all 0.2s', cursor: 'pointer',
    textAlign: 'left',
  }}
  onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-hover)' }}
  onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
  >
    <span style={{ fontSize: '16px' }}>{icon}</span>
    {label}
  </button>
)

export default function Sidebar() {
  const { activeTab, setActiveTab, messages, clearMessages, sessionId } = useDocuStore()

  return (
    <aside style={{
      width: '240px', minWidth: '240px',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--bg-border)',
      display: 'flex', flexDirection: 'column',
      padding: '24px 16px',
      height: '100vh',
    }}>
      {/* Logo */}
      <div style={{ marginBottom: '32px', paddingLeft: '4px' }}>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: '20px', fontWeight: 600,
          color: 'var(--text-primary)',
          letterSpacing: '-0.3px',
          lineHeight: 1.2,
        }}>
          DocuQuery
          <span style={{ color: 'var(--accent)', marginLeft: '4px' }}>AI</span>
        </div>
        <div style={{
          fontSize: '11px', color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)',
          marginTop: '4px', letterSpacing: '0.5px'
        }}>
          RAG · SQL · Gemini
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <NavItem
          icon="💬" label="Chat"
          active={activeTab === 'chat'}
          onClick={() => setActiveTab('chat')}
        />
        <NavItem
          icon="📂" label="Upload Docs"
          active={activeTab === 'upload'}
          onClick={() => setActiveTab('upload')}
        />
      </nav>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Session info */}
      <div style={{
        padding: '12px', borderRadius: 'var(--radius-md)',
        background: 'var(--bg-elevated)',
        border: '1px solid var(--bg-border)',
        marginBottom: '12px'
      }}>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '6px' }}>
          SESSION
        </div>
        <div style={{
          fontSize: '11px', color: 'var(--text-secondary)',
          fontFamily: 'var(--font-mono)',
          wordBreak: 'break-all', lineHeight: 1.4
        }}>
          {sessionId.slice(0, 18)}...
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px' }}>
          {messages.length} message{messages.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Clear chat */}
      {messages.length > 0 && (
        <button onClick={clearMessages} style={{
          padding: '9px', borderRadius: 'var(--radius-md)',
          background: 'transparent',
          border: '1px solid var(--bg-border)',
          color: 'var(--text-muted)', fontSize: '13px',
          transition: 'all 0.2s',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = 'var(--red)'
          e.currentTarget.style.color = 'var(--red)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--bg-border)'
          e.currentTarget.style.color = 'var(--text-muted)'
        }}>
          🗑 Clear conversation
        </button>
      )}
    </aside>
  )
}
