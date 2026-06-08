from langchain_google_genai import ChatGoogleGenerativeAI
# from langchain.prompts import PromptTemplate
from langchain_core.prompts import PromptTemplate
from retrieval.vector_retriever import search_documents
from retrieval.sql_retriever import query_database
from db.database import save_conversation
from config import GEMINI_API_KEY, GEMINI_CHAT_MODEL

llm = ChatGoogleGenerativeAI(
    model=GEMINI_CHAT_MODEL,
    google_api_key=GEMINI_API_KEY,
    temperature=0.3
)

PROMPT_TEMPLATE = """
You are DocuQuery AI, an intelligent assistant that answers questions
based on documents and database records.

DOCUMENT CONTEXT (from uploaded files):
{document_context}

DATABASE RESULTS (from project database):
{database_context}

CONVERSATION HISTORY:
{chat_history}

USER QUESTION: {question}

Instructions:
- Answer based on the context provided above
- If the document context is relevant, use it
- If the database results are relevant, use them
- If both are relevant, combine them into one coherent answer
- If neither contains the answer, say so honestly
- Be concise and professional

ANSWER:
"""

prompt = PromptTemplate(
    input_variables=["document_context", "database_context", "chat_history", "question"],
    template=PROMPT_TEMPLATE
)

def format_doc_context(doc_results: list) -> str:
    """Format retrieved document chunks into a readable string"""
    if not doc_results:
        return "No relevant document content found."
    context = ""
    for i, result in enumerate(doc_results, 1):
        context += f"\n[Source: {result['metadata']['filename']}]\n"
        context += result["content"] + "\n"
    return context

def format_chat_history(history: list) -> str:
    """Format conversation history"""
    if not history:
        return "No previous conversation."
    formatted = ""
    for item in reversed(history):
        formatted += f"User: {item['question']}\nAssistant: {item['answer']}\n\n"
    return formatted

def run_rag_pipeline(question: str, session_id: str, chat_history: list = []) -> dict:
    """
    Full RAG pipeline:
    1. Search documents (FAISS)
    2. Query database (SQL agent)
    3. Combine contexts
    4. Generate answer with Gemini
    5. Save to conversation history
    """

    print(f"\nProcessing question: {question}")

    # Step 1: Get relevant document chunks
    print("Searching documents...")
    doc_results = search_documents(question, top_k=4)
    doc_context = format_doc_context(doc_results)

    # Step 2: Get database results
    print("Querying database...")
    db_result = query_database(question)

    # Step 3: Format chat history
    history_text = format_chat_history(chat_history)

    # Step 4: Build prompt and get Gemini answer
    print("Generating answer with Gemini...")
    final_prompt = prompt.format(
        document_context=doc_context,
        database_context=db_result,
        chat_history=history_text,
        question=question
    )

    response = llm.invoke(final_prompt)
    answer = response.content

    # Step 5: Save to DB
    save_conversation(session_id, question, answer)

    return {
        "answer": answer,
        "sources": [r["metadata"]["filename"] for r in doc_results],
        "db_queried": True
    }