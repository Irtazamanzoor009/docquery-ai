// UploadPanel.jsx
// Document upload interface using react-dropzone
// Supports drag & drop or click to select PDF/DOCX files

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import useDocuStore from '../store/useDocuStore'

export default function UploadPanel() {
  const { uploadFile, ingestAllDocs, isUploading, uploadStatus, clearUploadStatus } = useDocuStore()

  const onDrop = useCallback(async (accepted) => {
    if (accepted.length === 0) return
    clearUploadStatus()
    // Upload files one by one
    for (const file of accepted) {
      await uploadFile(file)
    }
  }, [uploadFile, clearUploadStatus])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    disabled: isUploading,
  })

  return (
    <div style={{
      flex: 1, padding: '40px',
      overflowY: 'auto',
      display: 'flex', flexDirection: 'column', gap: '28px',
    }}>
      {/* Header */}
      <div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '26px', fontWeight: 500,
          color: 'var(--text-primary)', marginBottom: '8px',
        }}>
          Upload Documents
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Upload PDF or DOCX files to index them into the vector store. Once ingested, you can query them from the chat.
        </p>
      </div>

      {/* Dropzone */}
      <div {...getRootProps()} style={{
        border: `2px dashed ${isDragActive ? 'var(--accent)' : 'var(--bg-border)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '48px 32px',
        textAlign: 'center',
        background: isDragActive ? 'var(--accent-glow)' : 'var(--bg-elevated)',
        cursor: isUploading ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s',
        opacity: isUploading ? 0.6 : 1,
      }}>
        <input {...getInputProps()} />
        <div style={{ fontSize: '40px', marginBottom: '16px' }}>
          {isDragActive ? '📥' : '📁'}
        </div>
        <div style={{ color: 'var(--text-primary)', fontWeight: 500, marginBottom: '8px' }}>
          {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>
          or click to browse
        </div>
        <div style={{
          display: 'inline-flex', gap: '8px',
          padding: '6px 12px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--bg-border)',
          borderRadius: '20px',
        }}>
          {['PDF', 'DOCX'].map(t => (
            <span key={t} style={{
              fontSize: '11px', fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)', padding: '2px 8px',
              background: 'var(--bg-elevated)', borderRadius: '20px',
              border: '1px solid var(--bg-border)',
            }}>
              .{t.toLowerCase()}
            </span>
          ))}
        </div>
      </div>

      {/* Upload status */}
      {uploadStatus && (
        <div style={{
          padding: '14px 18px',
          borderRadius: 'var(--radius-md)',
          background: uploadStatus.type === 'success' ? 'var(--green-dim)' : 'var(--red-dim)',
          border: `1px solid ${uploadStatus.type === 'success' ? 'var(--green)' : 'var(--red)'}`,
          color: uploadStatus.type === 'success' ? 'var(--green)' : 'var(--red)',
          fontSize: '13px', display: 'flex', alignItems: 'center', gap: '10px',
        }}>
          <span>{uploadStatus.type === 'success' ? '✓' : '✕'}</span>
          <span>{uploadStatus.message}</span>
        </div>
      )}

      {/* Loading state */}
      {isUploading && (
        <div style={{
          padding: '14px 18px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--accent-glow)',
          border: '1px solid var(--accent-dim)',
          color: 'var(--accent)', fontSize: '13px',
          display: 'flex', alignItems: 'center', gap: '10px',
        }}>
          <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
          <span>Processing and indexing documents...</span>
        </div>
      )}

      {/* Divider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ flex: 1, height: '1px', background: 'var(--bg-border)' }} />
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>or</span>
        <div style={{ flex: 1, height: '1px', background: 'var(--bg-border)' }} />
      </div>

      {/* Ingest all button */}
      <div style={{
        padding: '24px',
        background: 'var(--bg-elevated)',
        border: '1px solid var(--bg-border)',
        borderRadius: 'var(--radius-lg)',
      }}>
        <div style={{ fontWeight: 500, marginBottom: '6px', fontSize: '15px' }}>
          Ingest existing documents
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>
          Index all files already placed in the <code style={{
            fontFamily: 'var(--font-mono)', fontSize: '12px',
            background: 'var(--bg-surface)', padding: '2px 6px',
            borderRadius: '4px', color: 'var(--text-secondary)'
          }}>data/uploads/</code> folder on the server.
        </div>
        <button
          onClick={ingestAllDocs}
          disabled={isUploading}
          style={{
            padding: '10px 20px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent)',
            color: '#fff', fontWeight: 500, fontSize: '14px',
            opacity: isUploading ? 0.6 : 1,
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => !isUploading && (e.currentTarget.style.opacity = '0.85')}
          onMouseLeave={e => !isUploading && (e.currentTarget.style.opacity = '1')}
        >
          {isUploading ? 'Ingesting...' : 'Ingest all documents'}
        </button>
      </div>

      {/* How it works info */}
      <div style={{
        padding: '20px 24px',
        background: 'var(--bg-elevated)',
        border: '1px solid var(--bg-border)',
        borderRadius: 'var(--radius-lg)',
      }}>
        <div style={{ fontWeight: 500, marginBottom: '14px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          How ingestion works
        </div>
        {[
          ['📖', 'Read', 'Text extracted from PDF or DOCX'],
          ['✂️', 'Chunk', 'Split into 1000-char overlapping pieces'],
          ['🔢', 'Embed', 'Gemini converts each chunk to a vector'],
          ['💾', 'Index', 'Vectors saved to FAISS for fast search'],
        ].map(([icon, step, desc]) => (
          <div key={step} style={{
            display: 'flex', alignItems: 'flex-start', gap: '12px',
            marginBottom: '10px', fontSize: '13px',
          }}>
            <span style={{ fontSize: '16px', flexShrink: 0 }}>{icon}</span>
            <div>
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{step} </span>
              <span style={{ color: 'var(--text-muted)' }}>— {desc}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
