from langchain_community.utilities import SQLDatabase
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from config import DATABASE_URL, GEMINI_API_KEY, GEMINI_CHAT_MODEL

# Connect LangChain to PostgreSQL
db = SQLDatabase.from_uri(DATABASE_URL)

# Initialize Gemini chat model
llm = ChatGoogleGenerativeAI(
    model=GEMINI_CHAT_MODEL,
    google_api_key=GEMINI_API_KEY,
    temperature=0
)

def query_database(question: str) -> str:
    """
    Manually builds SQL query using Gemini, runs it against PostgreSQL,
    returns the result as text. No agent_type needed.
    """
    try:
        # Step 1: Get table schema info
        table_info = db.get_table_info()

        # Step 2: Ask Gemini to write the SQL query
        sql_prompt = f"""You are a PostgreSQL expert. Given the table schema below, write a SQL query to answer the question.

Table Schema:
{table_info}

Question: {question}

Rules:
- Return ONLY the SQL query, nothing else
- No markdown, no backticks, no explanation
- Must be valid PostgreSQL syntax
"""
        sql_response = llm.invoke(sql_prompt)
        sql_query = sql_response.content.strip()
        
        # Clean up if Gemini adds backticks anyway
        if sql_query.startswith("```"):
            lines = sql_query.split("\n")
            sql_query = "\n".join(lines[1:-1])
        
        print(f"Generated SQL: {sql_query}")

        # Step 3: Run the SQL query
        result = db.run(sql_query)
        
        if not result:
            return "No matching records found in the database."
            
        return f"Database result: {result}"

    except Exception as e:
        print(f"SQL ERROR: {type(e).__name__}: {str(e)}")
        return f"Database query failed: {str(e)}"