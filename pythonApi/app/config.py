"""
Configuration management for the RAG API
"""
from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    """Application settings"""
    
    # API Settings
    app_name: str = "EduBridge RAG API"
    app_version: str = "2.0.0"
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    debug: bool = False
    
    # CORS Settings
    cors_origins: list = ["http://localhost:3000", "http://localhost:3001"]
    
    # Groq API
    groq_api_key: str
    default_llm_model: str = "llama-3.3-70b-versatile"
    
    # Qdrant Vector Database
    qdrant_host: str = "localhost"
    qdrant_port: int = 9333
    qdrant_collection_name: str = "edubridge_documents"
    qdrant_grpc_port: int = 9334
    qdrant_prefer_grpc: bool = False
    
    # Embedding Model
    embedding_model_name: str = "all-MiniLM-L6-v2"
    embedding_dimension: int = 384
    
    # RAG Parameters
    chunk_size: int = 500
    chunk_overlap: int = 50
    top_k_results: int = 5
    
    # Redis Cache (optional)
    redis_enabled: bool = False
    redis_host: str = "localhost"
    redis_port: int = 9379
    redis_db: int = 0
    redis_ttl: int = 3600  # 1 hour
    
    # Logging
    log_level: str = "INFO"
    log_file: str = "logs/rag_api.log"
    
    # File Upload
    max_upload_size: int = 50 * 1024 * 1024  # 50MB
    allowed_file_types: list = [".pdf", ".txt", ".doc", ".docx"]
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = False
        extra = "ignore"  # Ignore extra fields in .env file


# Create global settings instance
settings = Settings()
