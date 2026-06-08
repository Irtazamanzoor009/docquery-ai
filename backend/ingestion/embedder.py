import os
import faiss
import pickle
import numpy as np
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from config import GEMINI_API_KEY, VECTOR_STORE_PATH, EMBEDDING_MODEL

# Initialize Gemini embeddings
embeddings_model = GoogleGenerativeAIEmbeddings(
    model=EMBEDDING_MODEL,
    google_api_key=GEMINI_API_KEY
)

def get_embedding(text: str) -> list:
    """Convert a single text to a vector"""
    return embeddings_model.embed_query(text)

def build_faiss_index(chunks: list) -> None:
    """
    Convert all chunks to vectors and store in FAISS.
    Also saves the chunk metadata separately so we can
    retrieve the original text after a search.
    """
    print(f"Building FAISS index for {len(chunks)} chunks...")

    texts = [chunk["content"] for chunk in chunks]
    metadata = [chunk["metadata"] for chunk in chunks]

    # Get embeddings for all chunks
    print("Generating embeddings (this may take a moment)...")
    vectors = embeddings_model.embed_documents(texts)
    vectors_np = np.array(vectors, dtype="float32")

    # Build FAISS index
    dimension = vectors_np.shape[1]
    index = faiss.IndexFlatL2(dimension)
    index.add(vectors_np)

    # Save FAISS index
    os.makedirs(VECTOR_STORE_PATH, exist_ok=True)
    faiss.write_index(index, os.path.join(VECTOR_STORE_PATH, "index.faiss"))

    # Save texts and metadata alongside index
    with open(os.path.join(VECTOR_STORE_PATH, "chunks.pkl"), "wb") as f:
        pickle.dump({"texts": texts, "metadata": metadata}, f)

    print(f"FAISS index saved to {VECTOR_STORE_PATH}")
    print(f"Total vectors indexed: {index.ntotal}")