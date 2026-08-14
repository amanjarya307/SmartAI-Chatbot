import time
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base
from app.api import chat

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="A polished, internship-ready FastAPI AI Chatbot backed by SQLite, SQLAlchemy and Gemini.",
    version="1.0.0"
)

# CORS Middleware Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(chat.router, prefix="/api", tags=["chat"])

@app.get("/api/health")
def health_check():
    """
    Health check endpoint to verify backend is up and running.
    """
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "project": settings.PROJECT_NAME
    }
