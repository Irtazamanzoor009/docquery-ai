from dotenv import load_dotenv
import os

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
DATABASE_URL = os.getenv("DATABASE_URL")
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "../data/uploads")
VECTOR_STORE_PATH = os.getenv("VECTOR_STORE_PATH", "../vector_store/faiss_index")

# Gemini model names
GEMINI_CHAT_MODEL = "gemini-3.1-flash-lite-preview"
EMBEDDING_MODEL = "models/gemini-embedding-001"

# Chunking settings
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 200