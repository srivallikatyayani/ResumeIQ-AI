import os
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    PROJECT_NAME: str = "ResumeIQ AI"
    API_V1_STR: str = "/api/v1"
    
    # Database Settings
    DATABASE_URL: str = Field(
        default="postgresql://postgres:postgres@localhost:5432/resume_iq",
        validation_alias="DATABASE_URL"
    )
    # Fallback to SQLite if true or postgresql is unavailable
    USE_SQLITE_FALLBACK: bool = True
    SQLITE_URL: str = "sqlite:///./resume_iq.db"
    
    # LLM Settings (Defaults to Gemini)
    GEMINI_API_KEY: Optional[str] = Field(default=None, validation_alias="GEMINI_API_KEY")
    OPENAI_API_KEY: Optional[str] = Field(default=None, validation_alias="OPENAI_API_KEY")
    DEFAULT_LLM_MODEL: str = "gemini-1.5-flash" # Standard model for fast & rich resume analysis
    
    # Clerk Authentication
    CLERK_SECRET_KEY: Optional[str] = Field(default=None, validation_alias="CLERK_SECRET_KEY")
    CLERK_FRONTEND_API: Optional[str] = Field(default=None, validation_alias="CLERK_FRONTEND_API")
    
    # Supabase File Storage (Fallback to local disk storage if empty)
    SUPABASE_URL: Optional[str] = Field(default=None, validation_alias="SUPABASE_URL")
    SUPABASE_KEY: Optional[str] = Field(default=None, validation_alias="SUPABASE_KEY")
    SUPABASE_BUCKET: str = "resumes"
    LOCAL_STORAGE_DIR: str = "./storage"
    
    # CORS Origins
    BACKEND_CORS_ORIGINS: List[str] = ["*"] # Allow all for local and cloud demo

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()

# Make sure local storage directory exists
if not os.path.exists(settings.LOCAL_STORAGE_DIR):
    os.makedirs(settings.LOCAL_STORAGE_DIR, exist_ok=True)
