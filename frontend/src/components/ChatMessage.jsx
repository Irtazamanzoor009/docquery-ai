export default function ChatMessage({ message }) {
  const isUser = message.role === 'user'
  const isError = message.role === 'error'

  return (
    <div className={`message-row ${isUser ? 'user' : 'ai'}`}>
      <div className={`message-avatar ${isUser ? 'user' : isError ? 'error' : 'ai'}`}>
        {isUser ? 'U' : isError ? '!' : '◈'}
      </div>
      <div className={`message-bubble ${isUser ? 'user' : isError ? 'error' : 'ai'}`}>
        <p className="message-text">{message.content}</p>

        {message.sources && message.sources.length > 0 && (
          <div className="sources">
            <span className="sources-label">Sources</span>
            {[...new Set(message.sources)].map((s, i) => (
              <span key={i} className="source-tag">{s}</span>
            ))}
            {message.dbQueried && <span className="source-tag db">PostgreSQL</span>}
          </div>
        )}
      </div>
    </div>
  )
}
