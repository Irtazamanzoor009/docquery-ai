import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import { queryDocuments, ingestFile, ingestAll, getHistory } from '../services/api'

// Each message shape: { id, role: 'user'|'assistant', content, sources, timestamp, isLoading }

const useStore = create((set, get) => ({
  // ─── Session ───────────────────────────────────────
  sessionId: uuidv4(),

  resetSession: () => {
    set({ sessionId: uuidv4(), messages: [] })
  },

  // ─── Chat messages ─────────────────────────────────
  messages: [],

  addMessage: (msg) =>
    set((s) => ({ messages: [...s.messages, { id: uuidv4(), timestamp: new Date(), ...msg }] })),

  updateLastAssistant: (updates) =>
    set((s) => {
      const msgs = [...s.messages]
      for (let i = msgs.length - 1; i >= 0; i--) {
        if (msgs[i].role === 'assistant') {
          msgs[i] = { ...msgs[i], ...updates }
          break
        }
      }
      return { messages: msgs }
    }),

  // ─── Query ─────────────────────────────────────────
  isQuerying: false,

  sendQuestion: async (question) => {
    const { sessionId, addMessage, updateLastAssistant } = get()

    // Add user message
    addMessage({ role: 'user', content: question })

    // Add loading placeholder
    addMessage({ role: 'assistant', content: '', sources: [], isLoading: true })

    set({ isQuerying: true })

    try {
      const res = await queryDocuments(question, sessionId)
      const { answer, sources } = res.data
      updateLastAssistant({ content: answer, sources: sources || [], isLoading: false })
    } catch (err) {
      const errMsg = err?.response?.data?.detail || 'Something went wrong. Please try again.'
      updateLastAssistant({ content: errMsg, sources: [], isLoading: false, isError: true })
    } finally {
      set({ isQuerying: false })
    }
  },

  // ─── Ingestion ─────────────────────────────────────
  ingestStatus: null,   // null | 'loading' | 'success' | 'error'
  ingestMessage: '',
  uploadedFiles: [],

  uploadFile: async (file) => {
    set({ ingestStatus: 'loading', ingestMessage: `Ingesting ${file.name}...` })
    try {
      const res = await ingestFile(file)
      const { filename, chunks_created } = res.data
      set((s) => ({
        ingestStatus: 'success',
        ingestMessage: `${filename} — ${chunks_created} chunks indexed`,
        uploadedFiles: [...s.uploadedFiles, { name: filename, chunks: chunks_created }],
      }))
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Upload failed'
      set({ ingestStatus: 'error', ingestMessage: msg })
    }
  },

  ingestAllDocs: async () => {
    set({ ingestStatus: 'loading', ingestMessage: 'Ingesting all documents in uploads folder...' })
    try {
      const res = await ingestAll()
      const { documents_processed, total_chunks, files } = res.data
      set({
        ingestStatus: 'success',
        ingestMessage: `${documents_processed} files, ${total_chunks} chunks indexed`,
        uploadedFiles: files.map((f) => ({ name: f })),
      })
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Ingestion failed'
      set({ ingestStatus: 'error', ingestMessage: msg })
    }
  },

  clearIngestStatus: () => set({ ingestStatus: null, ingestMessage: '' }),

  // ─── Sidebar / UI ──────────────────────────────────
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}))

export default useStore
