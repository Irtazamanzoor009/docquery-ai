from sqlalchemy import create_engine, text
from config import DATABASE_URL

engine = create_engine(DATABASE_URL)

def init_db():
    """Create tables if they don't exist"""
    with engine.connect() as conn:
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS conversations (
                id SERIAL PRIMARY KEY,
                session_id VARCHAR(100) NOT NULL,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """))
        conn.commit()
    print("Database initialized successfully")

def save_conversation(session_id: str, question: str, answer: str):
    """Save a Q&A pair to conversation history"""
    with engine.connect() as conn:
        conn.execute(text("""
            INSERT INTO conversations (session_id, question, answer)
            VALUES (:session_id, :question, :answer)
        """), {"session_id": session_id, "question": question, "answer": answer})
        conn.commit()

def get_conversation_history(session_id: str, limit: int = 5):
    """Get last N conversations for a session"""
    with engine.connect() as conn:
        result = conn.execute(text("""
            SELECT question, answer, created_at
            FROM conversations
            WHERE session_id = :session_id
            ORDER BY created_at DESC
            LIMIT :limit
        """), {"session_id": session_id, "limit": limit})
        rows = result.fetchall()
        return [{"question": r[0], "answer": r[1], "created_at": str(r[2])} for r in rows]