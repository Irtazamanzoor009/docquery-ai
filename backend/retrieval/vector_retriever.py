import faiss
import pickle
import numpy as np
import os
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from config import GEMINI_API_KEY, VECTOR_STORE_PATH, EMBEDDING_MODEL

embeddings_model = GoogleGenerativeAIEmbeddings(
    model=EMBEDDING_MODEL,
    google_api_key=GEMINI_API_KEY
)

def load_faiss_index():
    """Load the saved FAISS index and chunk data"""
    index_path = os.path.join(VECTOR_STORE_PATH, "index.faiss")
    chunks_path = os.path.join(VECTOR_STORE_PATH, "chunks.pkl")

    if not os.path.exists(index_path):
        raise FileNotFoundError("FAISS index not found. Please ingest documents first.")

    index = faiss.read_index(index_path)

    with open(chunks_path, "rb") as f:
        chunk_data = pickle.load(f)

    return index, chunk_data["texts"], chunk_data["metadata"]

def search_documents(query: str, top_k: int = 4) -> list:
    """
    Search for the most relevant document chunks for a query.
    Returns top_k most similar chunks with their metadata.
    """
    index, texts, metadata = load_faiss_index()

    # Convert query to vector
    query_vector = np.array(
        [embeddings_model.embed_query(query)], dtype="float32"
    )

    # Search FAISS
    distances, indices = index.search(query_vector, top_k)

    results = []
    for i, idx in enumerate(indices[0]):
        if idx != -1:
            results.append({
                "content": texts[idx],
                "metadata": metadata[idx],
                "distance": float(distances[0][i])
            })

    return results