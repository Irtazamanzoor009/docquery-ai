from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from pipeline.rag_chain import run_rag_pipeline
from db.database import get_conversation_history

router = APIRouter()

class QueryRequest(BaseModel):
    question: str
    session_id: str = "default_session"

class HistoryRequest(BaseModel):
    session_id: str
    limit: int = 10

@router.post("/query")
async def query_documents(request: QueryRequest):
    """Ask a question against documents and database"""
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    try:
        # Get recent chat history for context
        history = get_conversation_history(request.session_id, limit=5)

        # Run full RAG pipeline
        result = run_rag_pipeline(
            question=request.question,
            session_id=request.session_id,
            chat_history=history
        )

        return {
            "status": "success",
            "session_id": request.session_id,
            "question": request.question,
            "answer": result["answer"],
            "sources": result["sources"],
            "db_queried": result["db_queried"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history/{session_id}")
async def get_history(session_id: str, limit: int = 10):
    """Get conversation history for a session"""
    history = get_conversation_history(session_id, limit)
    return {
        "session_id": session_id,
        "history": history,
        "count": len(history)
    }