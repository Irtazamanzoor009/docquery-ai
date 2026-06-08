import os
from pypdf import PdfReader
from docx import Document

def load_pdf(file_path: str) -> str:
    """Extract text from a PDF file"""
    reader = PdfReader(file_path)
    text = ""
    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text += extracted + "\n"
    return text

def load_docx(file_path: str) -> str:
    """Extract text from a DOCX file"""
    doc = Document(file_path)
    text = ""
    for paragraph in doc.paragraphs:
        if paragraph.text.strip():
            text += paragraph.text + "\n"
    return text

def load_document(file_path: str) -> dict:
    """
    Load any supported document.
    Returns dict with: content, filename, file_type
    """
    filename = os.path.basename(file_path)
    extension = filename.split(".")[-1].lower()

    if extension == "pdf":
        content = load_pdf(file_path)
        file_type = "pdf"
    elif extension == "docx":
        content = load_docx(file_path)
        file_type = "docx"
    else:
        raise ValueError(f"Unsupported file type: {extension}")

    return {
        "content": content,
        "filename": filename,
        "file_type": file_type
    }

def load_all_documents(directory: str) -> list:
    """Load all PDF and DOCX files from a directory"""
    documents = []
    for filename in os.listdir(directory):
        if filename.endswith(".pdf") or filename.endswith(".docx"):
            file_path = os.path.join(directory, filename)
            try:
                doc = load_document(file_path)
                documents.append(doc)
                print(f"Loaded: {filename}")
            except Exception as e:
                print(f"Error loading {filename}: {e}")
    return documents