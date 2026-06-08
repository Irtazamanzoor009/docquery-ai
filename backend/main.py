from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.ingest import router as ingest_router
from routes.query import router as query_router
from db.database import init_db

app = FastAPI(
    title="DocuQuery AI",
    description="Natural language querying over documents and databases using RAG",
    version="1.0.0"
)

# CORS - allows frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(ingest_router, prefix="/api", tags=["Ingestion"])
app.include_router(query_router, prefix="/api", tags=["Query"])

@app.on_event("startup")
async def startup_event():
    init_db()
    print("DocuQuery AI is running!")

@app.get("/")
async def root():
    return {"message": "DocuQuery AI is running", "docs": "/docs"}