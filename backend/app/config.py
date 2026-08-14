import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str = "SmartAI-Chatbot"
    DATABASE_URL: str = "sqlite:///./chatbot.db"
    
    # Gemini Configuration
    GEMINI_API_KEY: str | None = None
    
    # CORS Origins (JSON list or comma-separated string)
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000"
    ]
    
    # Message constraints
    MAX_MESSAGE_LENGTH: int = 4000

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

# Instantiate settings
settings = Settings()

# Post-processing override if not loaded from .env/env directly
if not settings.GEMINI_API_KEY:
    settings.GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")
