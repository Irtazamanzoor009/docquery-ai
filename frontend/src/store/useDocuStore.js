// useDocuStore.js — Zustand global state
// This is the single source of truth for the entire app
// Any component can read or update state by importing this hook

import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import { queryDocuments, ingestFile, ingestAll } from '../services/api'

const useDocuStore = create((set, get) => ({

  // ─── Session ──────────────────────────────────────────────
  // Each browser session gets a unique ID so conversation
  // history is tracked separately per user
  sessionId: uuidv4(),

  // ─── Messages ─────────────────────────────────────────────
  // Array of { id, role: 'user'|'assistant', content, sources, timestamp }
  messages: [],

  // ─── UI state ─────────────────────────────────────────────
  isLoading: false,       // waiting for API response
  isUploading: false,     // file upload in progress
  uploadStatus: null,     // { type: 'success'|'error', message }
  activeTab: 'chat',      // 'chat' | 'upload'

  // ─── Actions ──────────────────────────────────────────────

  setActiveTab: (tab) => set({ activeTab: tab }),

  clearUploadStatus: () => set({ uploadStatus: null }),

  // Send a question through the RAG pipeline
  sendMessage: async (question) => {
    if (!question.trim()) return

    const { sessionId, messages } = get()

    // Add user message immediately (optimistic UI)
    const userMsg = {
      id: uuidv4(),
      role: 'user',
      content: question,
      timestamp: new Date()
    }

    set({ messages: [...messages, userMsg], isLoading: true })

    try {
      const result = await queryDocuments(question, sessionId)

      const assistantMsg = {
        id: uuidv4(),
        role: 'assistant',
        content: result.answer,
        sources: result.sources || [],
        dbQueried: result.db_queried,
        timestamp: new Date()
      }

      set(state => ({
        messages: [...state.messages, assistantMsg],
        isLoading: false
      }))
    } catch (err) {
      const errorMsg = {
        id: uuidv4(),
        role: 'assistant',
        content: 'Something went wrong. Make sure the backend is running and documents are ingested.',
        isError: true,
        timestamp: new Date()
      }
      set(state => ({
        messages: [...state.messages, errorMsg],
        isLoading: false
      }))
    }
  },

  // Upload a single file
  uploadFile: async (file) => {
    set({ isUploading: true, uploadStatus: null })
    try {
      const result = await ingestFile(file)
      set({
        isUploading: false,
        uploadStatus: {
          type: 'success',
          message: `"${result.filename}" ingested — ${result.chunks_created} chunks indexed`
        }
      })
    } catch (err) {
      set({
        isUploading: false,
        uploadStatus: {
          type: 'error',
          message: err.response?.data?.detail || 'Upload failed. Check the backend.'
        }
      })
    }
  },

  // Ingest all docs already on server
  ingestAllDocs: async () => {
    set({ isUploading: true, uploadStatus: null })
    try {
      const result = await ingestAll()
      set({
        isUploading: false,
        uploadStatus: {
          type: 'success',
          message: `${result.documents_processed} documents ingested — ${result.total_chunks} total chunks indexed`
        }
      })
    } catch (err) {
      set({
        isUploading: false,
        uploadStatus: {
          type: 'error',
          message: err.response?.data?.detail || 'Ingestion failed. Check the backend.'
        }
      })
    }
  },

  clearMessages: () => set({ messages: [], sessionId: uuidv4() }),
}))

export default useDocuStore
