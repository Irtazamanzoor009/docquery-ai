import os
import shutil
from fastapi import APIRouter, UploadFile, File, HTTPException
from ingestion.document_loader import load_document, load_all_documents
from ingestion.chunker import chunk_documents
from ingestion.embedder import build_faiss_index
from config import UPLOAD_DIR

router = APIRouter()

@router.post("/ingest/file")
async def ingest_single_file(file: UploadFile = File(...)):
    """Upload and ingest a single PDF or DOCX file"""

    # Validate file type
    if not (file.filename.endswith(".pdf") or file.filename.endswith(".docx")):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported")

    # Save uploaded file
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Load, chunk, embed
    try:
        document = load_document(file_path)
        from ingestion.chunker import chunk_text
        chunks = chunk_text(document["content"], document["filename"])
        build_faiss_index(chunks)

        return {
            "status": "success",
            "filename": file.filename,
            "chunks_created": len(chunks),
            "message": f"File ingested and indexed successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/ingest/all")
async def ingest_all_documents():
    """Ingest all documents already in the uploads folder"""
    try:
        documents = load_all_documents(UPLOAD_DIR)

        if not documents:
            return {"status": "warning", "message": "No documents found in uploads folder"}

        chunks = chunk_documents(documents)
        build_faiss_index(chunks)

        return {
            "status": "success",
            "documents_processed": len(documents),
            "total_chunks": len(chunks),
            "files": [doc["filename"] for doc in documents]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))