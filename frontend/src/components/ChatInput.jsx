import { useState } from 'react'
import useDocuStore from '../store/useDocuStore'

const SUGGESTIONS = [
  'What are the key risks in the project report?',
  'Which tasks are delayed and who is responsible?',
  'What is the code review policy?',
  'Who is the top performer this quarter?',
]

export default function ChatInput() {
  const [input, setInput] = useState('')
  const { sendQuestion, isLoading } = useDocuStore()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    sendQuestion(input.trim())
    setInput('')
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) handleSubmit(e)
  }

  return (
    <div className="input-area">
      <div className="suggestions">
        {SUGGESTIONS.map((s, i) => (
          <button key={i} className="suggestion-chip" onClick={() => { setInput(s) }}>
            {s}
          </button>
        ))}
      </div>

      <form className="input-form" onSubmit={handleSubmit}>
        <textarea
          className="chat-textarea"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask anything about your documents or database..."
          rows={1}
          disabled={isLoading}
        />
        <button type="submit" className="send-btn" disabled={isLoading || !input.trim()}>
          {isLoading ? <span className="spinner" /> : '↑'}
        </button>
      </form>
      <p className="input-hint">Enter to send · Shift+Enter for new line</p>
    </div>
  )
}
