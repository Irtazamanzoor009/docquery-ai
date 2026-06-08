# DocuQuery AI

A full-stack RAG (Retrieval-Augmented Generation) application that enables natural language querying over mixed document corpora and structured databases. Ask questions in plain English — get answers grounded in your uploaded PDFs, Word documents, and live database records.

---

## What Is This Project?

DocuQuery AI solves a real problem: organizations store knowledge in two completely separate places — unstructured documents (PDFs, reports, policies) and structured databases (project records, employee data, transactions). Querying both together traditionally required manual work.

This application connects both sources through a single conversational interface. Upload your documents, connect your database, and ask questions like:

- *"What are the key risks in our Q1 report?"*
- *"Which tasks are delayed and who is responsible?"*
- *"Who is Ali Hassan and how many of his tasks are overdue?"*

The last question is the most powerful — it pulls context from a PDF (who Ali Hassan is) and simultaneously queries the database (how many overdue tasks) and combines both into one coherent answer.

---

## How It Works — RAG Pipeline

```
User Question
     │
     ▼
Convert question to vector (Gemini Embeddings)
     │
     ├──────────────────────────────────────────────┐
     ▼                                              ▼
Search FAISS index                      Generate SQL with Gemini
(finds relevant document chunks)        (queries PostgreSQL directly)
     │                                              │
     ▼                                              ▼
Retrieve original text               Get structured database results
from chunks.pkl                                     │
     │                                              │
     └──────────────────┬───────────────────────────┘
                        ▼
          Combine both results as context
                        │
                        ▼
          Send to Gemini 2.0 Flash with prompt
                        │
                        ▼
               Final answer returned
                        │
                        ▼
          Save to PostgreSQL conversation history
```

**Key concept:** FAISS stores only vectors (numbers). Text is stored separately in `chunks.pkl`. When FAISS finds the most similar vectors, it returns index positions which are used to fetch the original text.

---

## Real World Use Cases

| Industry | Use Case |
|---|---|
| Legal | Query contracts and case databases together |
| Finance | Ask questions across audit reports and transaction records |
| Healthcare | Patient documents combined with structured medical records |
| HR | Policy documents with employee database |
| Project Management | Sprint reports with Jira/task data |

---

## Tech Stack

| Technology | Purpose |
|---|---|
| **Python + FastAPI** | Backend API with async endpoints |
| **LangChain** | Framework connecting LLM, retrieval, and SQL tools |
| **Google Gemini 2.0 Flash** | LLM for answer generation and SQL query writing |
| **Gemini Embeddings** | Converting text to vectors (`gemini-embedding-001`) |
| **FAISS** | Facebook's vector similarity search library |
| **PostgreSQL** | Structured data source + conversation history storage |
| **SQLAlchemy** | Python ORM for PostgreSQL connection |
| **pypdf + python-docx** | Extracting text from PDF and DOCX files |
| **React + Vite** | Frontend single page application |
| **Zustand** | Lightweight frontend state management |
| **Axios** | HTTP client for frontend-backend communication |

---

## Project Structure

```
docuquery-ai/
│
├── backend/
│   ├── main.py                  # FastAPI app entry point, registers routes
│   ├── config.py                # All environment variables and settings
│   │
│   ├── ingestion/
│   │   ├── document_loader.py   # Reads PDF and DOCX files, extracts text
│   │   ├── chunker.py           # Splits text into overlapping chunks
│   │   └── embedder.py          # Converts chunks to vectors, saves FAISS index
│   │
│   ├── retrieval/
│   │   ├── vector_retriever.py  # Searches FAISS for relevant chunks
│   │   └── sql_retriever.py     # Gemini writes SQL, runs against PostgreSQL
│   │
│   ├── pipeline/
│   │   └── rag_chain.py         # Orchestrates full pipeline, calls Gemini
│   │
│   ├── routes/
│   │   ├── ingest.py            # POST /api/ingest/file and /api/ingest/all
│   │   └── query.py             # POST /api/query, GET /api/history/{session_id}
│   │
│   └── db/
│       └── database.py          # PostgreSQL connection, conversation history
│
├── frontend/
│   └── src/
│       ├── App.jsx              # Root layout, sidebar + active panel
│       ├── store/
│       │   └── useDocuStore.js  # Zustand global state management
│       ├── services/
│       │   └── api.js           # All backend API calls
│       └── components/
│           ├── Sidebar.jsx      # Navigation, session info
│           ├── ChatWindow.jsx   # Chat interface, message list, input bar
│           ├── MessageBubble.jsx # Single message with source badges
│           └── UploadPanel.jsx  # Drag & drop document upload
│
├── data/
│   └── uploads/                 # Uploaded PDF and DOCX files stored here
│
├── vector_store/
│   └── faiss_index/
│       ├── index.faiss          # FAISS vector index (auto-generated)
│       └── chunks.pkl           # Original text chunks + metadata (auto-generated)
│
└── .env                         # Environment variables (never commit this)
```

---

## Prerequisites

- Python 3.10 or higher
- Node.js 18 or higher
- PostgreSQL installed and running
- Google Gemini API key (free at [aistudio.google.com](https://aistudio.google.com))

---

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/your-username/docuquery-ai.git
cd docuquery-ai
```

### 2. Set up PostgreSQL

Install PostgreSQL and open pgAdmin 4. Create a new database named `docuquery_db`.

Open the Query Tool and run:

```sql
CREATE TABLE IF NOT EXISTS conversations (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(100) NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS project_tasks (
    id SERIAL PRIMARY KEY,
    project_name VARCHAR(100),
    task_title VARCHAR(200),
    assigned_to VARCHAR(100),
    status VARCHAR(50),
    priority VARCHAR(20),
    estimated_hours INTEGER,
    actual_hours INTEGER,
    due_date DATE,
    completed_date DATE
);
```

Insert sample data from the `database_seed.sql` file if provided, or add your own records.

### 3. Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend/` folder:

```env
GEMINI_API_KEY=your_gemini_api_key_here
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/docuquery_db
UPLOAD_DIR=../data/uploads
VECTOR_STORE_PATH=../vector_store/faiss_index
```

### 5. Frontend Setup

```bash
cd frontend
npm install
```

---

## Running the Application

### Start the backend

```bash
cd backend
venv\Scripts\activate
uvicorn main:app --reload
```

Backend runs at: `http://localhost:8000`
Swagger API docs: `http://localhost:8000/docs`

### Start the frontend

```bash
cd frontend
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## Usage

### Step 1 — Add documents

Place your PDF or DOCX files inside `data/uploads/`, then either:
- Open the frontend → Upload tab → click "Ingest all documents"
- Or POST to `http://localhost:8000/api/ingest/all`

This is a **one-time operation**. The FAISS index is saved to disk and persists across server restarts.

### Step 2 — Ask questions

Open the frontend → Chat tab and start asking questions. Examples:

```
"What are the key risks mentioned in the project report?"
"Which tasks are delayed and who is responsible?"
"What is the code review policy?"
"How is Sara Khan performing compared to others?"
"Who is Ali Hassan and how many of his tasks are delayed?"
```

---

## API Reference

### Ingest Documents

```
POST /api/ingest/all
Ingests all documents in the uploads folder

POST /api/ingest/file
Body: multipart/form-data with 'file' field
Ingests a single uploaded file
```

### Query

```
POST /api/query
Body: {
  "question": "your question here",
  "session_id": "unique_session_id"
}

Response: {
  "status": "success",
  "answer": "...",
  "sources": ["filename.pdf"],
  "db_queried": true
}
```

### History

```
GET /api/history/{session_id}
Returns conversation history for a session
```

---

## Important Notes

**FAISS index persistence** — The vector index is saved to disk. You do NOT need to re-ingest documents every time you restart the server. Only re-ingest when you add or remove documents.

**FAISS storage format** — FAISS stores only vectors (numbers). The original text is stored separately in `chunks.pkl` as a Python dictionary. FAISS returns index positions, which are used to retrieve the original text.

**SQL generation** — The app does not use a pre-built SQL agent. Gemini reads your database schema and writes the SQL query itself, then the app executes it directly against PostgreSQL.

**Conversation memory** — The last 5 messages from your session are included in every prompt, giving Gemini context for follow-up questions.

**Both sources always queried** — Every question searches both documents and database simultaneously. Gemini decides which results are relevant when composing the final answer.

---

## Current Limitations

- Single-user architecture — no authentication or per-user data isolation
- FAISS index is rebuilt completely when new documents are added (not incremental)
- No support for tables/images inside PDFs — text extraction only
- Database schema is fixed — changing tables requires code changes

---

## License

MIT License — free to use, modify, and distribute.