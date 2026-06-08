// App.jsx
// Root component — layout shell with Sidebar + active panel
// Reads activeTab from Zustand to decide which panel to show

import useDocuStore from './store/useDocuStore'
import Sidebar from './components/Sidebar'
import ChatWindow from './components/ChatWindow'
import UploadPanel from './components/UploadPanel'

export default function App() {
  const activeTab = useDocuStore(state => state.activeTab)

  return (
    <>
      {/* Global animation styles */}
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        .markdown-body p { margin-bottom: 10px; }
        .markdown-body p:last-child { margin-bottom: 0; }
        .markdown-body ul, .markdown-body ol {
          padding-left: 20px; margin-bottom: 10px;
        }
        .markdown-body li { margin-bottom: 4px; }
        .markdown-body strong { color: var(--text-primary); font-weight: 600; }
        .markdown-body code {
          font-family: var(--font-mono);
          background: var(--bg-surface);
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 12px;
          color: var(--accent);
        }
        .markdown-body h1, .markdown-body h2, .markdown-body h3 {
          color: var(--text-primary);
          font-weight: 600;
          margin: 12px 0 6px;
        }
        .markdown-body h1 { font-size: 16px; }
        .markdown-body h2 { font-size: 15px; }
        .markdown-body h3 { font-size: 14px; }
      `}</style>

      <div style={{
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
        background: 'var(--bg-base)',
      }}>
        <Sidebar />
        {activeTab === 'chat' ? <ChatWindow /> : <UploadPanel />}
      </div>
    </>
  )
}
