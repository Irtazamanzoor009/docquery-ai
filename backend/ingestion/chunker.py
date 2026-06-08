from config import CHUNK_SIZE, CHUNK_OVERLAP

def chunk_text(text: str, filename: str) -> list:
    """
    Split text into overlapping chunks.
    Each chunk keeps metadata about which file it came from.
    
    Why overlap? So that information at chunk boundaries
    isn't lost between two chunks.
    """
    chunks = []
    start = 0
    chunk_index = 0

    while start < len(text):
        end = start + CHUNK_SIZE
        chunk_content = text[start:end]

        if chunk_content.strip():
            chunks.append({
                "content": chunk_content,
                "metadata": {
                    "filename": filename,
                    "chunk_index": chunk_index,
                    "start_char": start,
                    "end_char": end
                }
            })
            chunk_index += 1

        # Move forward but keep overlap
        start = end - CHUNK_OVERLAP

    return chunks

def chunk_documents(documents: list) -> list:
    """Chunk a list of loaded documents"""
    all_chunks = []
    for doc in documents:
        chunks = chunk_text(doc["content"], doc["filename"])
        all_chunks.extend(chunks)
        print(f"  {doc['filename']}: {len(chunks)} chunks created")
    return all_chunks