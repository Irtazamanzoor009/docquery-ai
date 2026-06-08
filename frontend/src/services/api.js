// api.js — all backend communication lives here
// Every function talks to FastAPI and returns clean data

import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
})

// Upload a single file (PDF or DOCX)
export const ingestFile = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  const res = await api.post('/ingest/file', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res.data
}

// Ingest all documents already in the uploads folder
export const ingestAll = async () => {
  const res = await api.post('/ingest/all')
  return res.data
}

// Ask a question — main RAG pipeline call
export const queryDocuments = async (question, sessionId) => {
  const res = await api.post('/query', {
    question,
    session_id: sessionId
  })
  return res.data
}

// Get conversation history for a session
export const getHistory = async (sessionId) => {
  const res = await api.get(`/history/${sessionId}`)
  return res.data
}
