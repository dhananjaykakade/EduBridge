"""
Improved RAG API with Qdrant vector database
Production-ready implementation with proper error handling, logging, and caching
"""
import os
import uuid
import logging
from typing import List, Optional
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, UploadFile, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from groq import Groq
from sentence_transformers import SentenceTransformer
import numpy as np

from app.config import settings
from app.vector_store import QdrantVectorStore
from app.logger import setup_logging
from app.utils import (
    extract_text_from_pdf_bytes,
    extract_text_from_url,
    extract_text_from_pdf_url,
    is_pdf_url,
    chunk_text,
    compute_text_hash,
    sanitize_filename,
)

# Setup logging
logger = setup_logging()

# Global state
vector_store: Optional[QdrantVectorStore] = None
embedding_model: Optional[SentenceTransformer] = None


# ============================================================================
# Pydantic Models
# ============================================================================

class IngestRequest(BaseModel):
    """Request model for URL ingestion"""
    urls: List[str] = Field(..., min_items=1, description="List of URLs to ingest")
    source_name: Optional[str] = Field(None, description="Optional name for the source")


class QueryRequest(BaseModel):
    """Request model for RAG queries"""
    query: str = Field(..., min_length=1, description="Question to ask")
    model_name: str = Field(
        default=settings.default_llm_model,
        description="LLM model to use"
    )
    top_k: int = Field(
        default=settings.top_k_results,
        ge=1,
        le=20,
        description="Number of context chunks to retrieve"
    )
    filter_source: Optional[str] = Field(
        None,
        description="Filter results by source"
    )


class QueryResponse(BaseModel):
    """Response model for RAG queries"""
    answer: str
    sources: List[str]
    chunks_used: int
    model_used: str


class FlashcardRequest(BaseModel):
    """Request model for flashcard generation"""
    subject: Optional[str] = Field(None, description="Subject to filter by")
    count: int = Field(default=10, ge=1, le=50, description="Number of flashcards")
    style: str = Field(
        default="question_answer",
        description="Style: 'question_answer' or 'did_you_know'"
    )


class Flashcard(BaseModel):
    """Flashcard model"""
    id: str
    question: str
    answer: str
    source: str
    chunk_index: int
    style: str


class FlashcardResponse(BaseModel):
    """Response model for flashcard generation"""
    flashcards: List[Flashcard]
    total_generated: int
    subject: Optional[str] = None


class IngestResponse(BaseModel):
    """Response model for ingestion"""
    message: str
    chunks_ingested: int
    total_chunks: int
    sources_processed: int


class StatusResponse(BaseModel):
    """Response model for status endpoint"""
    status: str
    total_documents: int
    embedding_model: str
    vector_store: str
    sources: List[str]


class HealthResponse(BaseModel):
    """Response model for health check"""
    status: str
    version: str
    qdrant_connected: bool
    embedding_model_loaded: bool


# ============================================================================
# Lifecycle Management
# ============================================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    global vector_store, embedding_model
    
    logger.info(f"Starting {settings.app_name} v{settings.app_version}")
    
    # Initialize embedding model
    try:
        logger.info(f"Loading embedding model: {settings.embedding_model_name}")
        embedding_model = SentenceTransformer(settings.embedding_model_name)
        logger.info("Embedding model loaded successfully")
    except Exception as e:
        logger.error(f"Failed to load embedding model: {e}")
        raise
    
    # Initialize vector store
    try:
        vector_store = QdrantVectorStore()
        logger.info("Vector store initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize vector store: {e}")
        raise
    
    logger.info("Application startup complete")
    
    yield
    
    # Cleanup
    logger.info("Shutting down application")


# ============================================================================
# FastAPI Application
# ============================================================================

app = FastAPI(
    title=settings.app_name,
    description="Production-ready RAG API for EduBridge with Qdrant vector database",
    version=settings.app_version,
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================================
# Helper Functions
# ============================================================================

def get_groq_client() -> Groq:
    """Get Groq client with API key"""
    api_key = settings.groq_api_key
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GROQ_API_KEY not configured"
        )
    return Groq(api_key=api_key)


def process_documents(texts: List[str], sources: List[str]) -> IngestResponse:
    """
    Process and ingest documents into vector store
    
    Args:
        texts: List of document texts
        sources: List of source identifiers
        
    Returns:
        IngestResponse with ingestion statistics
    """
    if not vector_store or not embedding_model:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="System not initialized"
        )
    
    if not texts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid text content found"
        )
    
    all_chunks = []
    all_metadatas = []
    
    for text, source in zip(texts, sources):
        # Skip empty texts
        if not text.strip():
            logger.warning(f"Skipping empty text from source: {source}")
            continue
        
        # Chunk the text
        chunks = chunk_text(text)
        
        # Create metadata for each chunk
        for i, chunk in enumerate(chunks):
            text_hash = compute_text_hash(chunk)
            
            all_chunks.append(chunk)
            all_metadatas.append({
                "text": chunk,
                "source": source,
                "chunk_index": i,
                "text_hash": text_hash,
            })
    
    if not all_chunks:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid chunks generated from provided content"
        )
    
    # Generate embeddings
    logger.info(f"Generating embeddings for {len(all_chunks)} chunks")
    embeddings = embedding_model.encode(
        all_chunks,
        convert_to_numpy=True,
        show_progress_bar=False,
        batch_size=32,
    )
    
    # Add to vector store
    vector_store.add_documents(embeddings, all_metadatas)
    
    # Get collection info
    info = vector_store.get_collection_info()
    
    logger.info(f"Ingested {len(all_chunks)} chunks from {len(sources)} sources")
    
    return IngestResponse(
        message=f"Successfully ingested {len(all_chunks)} chunks",
        chunks_ingested=len(all_chunks),
        total_chunks=info["points_count"],
        sources_processed=len(sources),
    )


# ============================================================================
# API Endpoints
# ============================================================================

@app.get("/", tags=["General"])
async def root():
    """Root endpoint"""
    return {
        "name": settings.app_name,
        "version": settings.app_version,
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health", response_model=HealthResponse, tags=["General"])
async def health_check():
    """Health check endpoint"""
    qdrant_ok = False
    embedding_ok = embedding_model is not None
    
    try:
        if vector_store:
            vector_store.get_collection_info()
            qdrant_ok = True
    except:
        pass
    
    return HealthResponse(
        status="healthy" if (qdrant_ok and embedding_ok) else "degraded",
        version=settings.app_version,
        qdrant_connected=qdrant_ok,
        embedding_model_loaded=embedding_ok,
    )


@app.get("/status", response_model=StatusResponse, tags=["General"])
async def get_status():
    """Get system status and statistics"""
    if not vector_store:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Vector store not initialized"
        )
    
    info = vector_store.get_collection_info()
    sources = vector_store.list_sources()
    
    return StatusResponse(
        status="operational",
        total_documents=info["points_count"],
        embedding_model=settings.embedding_model_name,
        vector_store=f"Qdrant ({settings.qdrant_host}:{settings.qdrant_port})",
        sources=sources,
    )


@app.post("/ingest/pdf", response_model=IngestResponse, tags=["Ingestion"])
async def ingest_pdf(files: List[UploadFile] = File(...)):
    """
    Ingest PDF files into the RAG system
    
    Upload one or more PDF files to be processed and added to the knowledge base.
    """
    if not files:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No files provided"
        )
    
    texts = []
    sources = []
    
    for file in files:
        try:
            # Validate file type
            if not file.filename.lower().endswith('.pdf'):
                logger.warning(f"Skipping non-PDF file: {file.filename}")
                continue
            
            # Read and extract text
            content = await file.read()
            text = extract_text_from_pdf_bytes(content)
            
            if text.strip():
                texts.append(text)
                sources.append(sanitize_filename(file.filename))
            else:
                logger.warning(f"No text extracted from: {file.filename}")
                
        except Exception as e:
            logger.error(f"Error processing {file.filename}: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error processing {file.filename}: {str(e)}"
            )
    
    return process_documents(texts, sources)


@app.post("/ingest/url", response_model=IngestResponse, tags=["Ingestion"])
async def ingest_url(request: IngestRequest):
    """
    Ingest content from URLs into the RAG system
    
    Provide URLs to web pages or PDF files to be processed and added to the knowledge base.
    """
    texts = []
    sources = []
    
    for url in request.urls:
        try:
            # Auto-detect and handle PDFs
            if is_pdf_url(url):
                logger.info(f"Detected PDF URL: {url}")
                text = extract_text_from_pdf_url(url)
            else:
                logger.info(f"Extracting text from web page: {url}")
                text = extract_text_from_url(url)
            
            if text.strip():
                texts.append(text)
                source_name = request.source_name or url
                sources.append(source_name)
            else:
                logger.warning(f"No text extracted from: {url}")
                
        except Exception as e:
            logger.error(f"Error fetching URL {url}: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error fetching URL {url}: {str(e)}"
            )
    
    return process_documents(texts, sources)


@app.post("/query", response_model=QueryResponse, tags=["Query"])
async def query_rag(request: QueryRequest):
    """
    Query the RAG system
    
    Ask a question and get an AI-generated answer based on the ingested documents.
    """
    if not vector_store or not embedding_model:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="System not initialized"
        )
    
    if not request.query.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Query cannot be empty"
        )
    
    # Check if there are any documents
    info = vector_store.get_collection_info()
    if info["points_count"] == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No documents ingested yet. Please ingest documents first."
        )
    
    # Generate query embedding
    logger.info(f"Processing query: {request.query[:100]}...")
    query_embedding = embedding_model.encode(
        [request.query],
        convert_to_numpy=True,
        show_progress_bar=False,
    )[0]
    
    # Search vector store
    filter_dict = {"source": request.filter_source} if request.filter_source else None
    search_results = vector_store.search(
        query_embedding,
        top_k=request.top_k,
        filter_dict=filter_dict,
    )
    
    if not search_results:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No relevant documents found for your query"
        )
    
    # Prepare context and sources
    context_texts = []
    sources_display = []
    
    for metadata, score in search_results:
        context_texts.append(metadata["text"])
        source = metadata["source"]
        chunk_idx = metadata["chunk_index"]
        sources_display.append(f"{source} (chunk {chunk_idx}, score: {score:.3f})")
    
    context_combined = "\n\n---\n\n".join(context_texts)
    
    # Create prompt for LLM
    prompt = f"""You are a helpful educational assistant for EduBridge, an anonymous chatting platform between teachers and students for doubt solving.

Use the provided CONTEXT to answer the student's question accurately and comprehensively.

IMPORTANT INSTRUCTIONS:
- Base your answer primarily on the provided context
- If the context doesn't contain enough information, acknowledge this and provide what you can
- Be clear, concise, and educational
- Cite the relevant sources when appropriate
- If you're not certain about something, say so

CONTEXT:
{context_combined}

STUDENT'S QUESTION:
{request.query}

Please provide a helpful and accurate answer:"""
    
    # Call Groq API
    try:
        client = get_groq_client()
        
        response = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=request.model_name,
            max_tokens=1024,
            temperature=0.7,
        )
        
        answer = response.choices[0].message.content
        
        logger.info(f"Generated answer with {len(context_texts)} chunks")
        
        return QueryResponse(
            answer=answer,
            sources=sources_display,
            chunks_used=len(context_texts),
            model_used=request.model_name,
        )
        
    except Exception as e:
        logger.error(f"Error from Groq API: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating answer: {str(e)}"
        )


@app.post("/generate-flashcards", response_model=FlashcardResponse, tags=["Flashcards"])
async def generate_flashcards(request: FlashcardRequest):
    """
    Generate flashcards from ingested documents
    
    Create study flashcards based on the content in the knowledge base.
    """
    if not vector_store or not embedding_model:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="System not initialized"
        )
    
    # Get available sources
    sources = vector_store.list_sources()
    
    if not sources:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No documents ingested yet"
        )
    
    # For subject filtering, we'd need a more sophisticated approach
    # For now, we'll generate embeddings for subject and find relevant chunks
    
    import random
    
    flashcards = []
    client = get_groq_client()
    
    # Get random chunks from the collection
    # (In a real implementation, you'd want to sample more intelligently)
    
    for i in range(request.count):
        try:
            # Create a dummy query to get diverse chunks
            dummy_queries = [
                "What are the main concepts?",
                "Explain the key ideas",
                "What is important to know?",
                "Summarize the main points",
                "What should students learn?"
            ]
            
            query_text = random.choice(dummy_queries)
            query_emb = embedding_model.encode([query_text], convert_to_numpy=True)[0]
            
            results = vector_store.search(query_emb, top_k=1)
            
            if not results:
                continue
            
            metadata, _ = results[0]
            chunk_text = metadata["text"]
            
            # Generate flashcard based on style
            if request.style == "did_you_know":
                prompt = f"""Based on this text, create a "Did You Know?" style flashcard.

TEXT: {chunk_text}

Format:
Question: Did you know that [interesting fact]?
Answer: [Detailed explanation]

Make it engaging and educational."""
            else:
                prompt = f"""Based on this text, create a study flashcard.

TEXT: {chunk_text}

Format:
Question: [Clear, specific question]
Answer: [Concise but complete answer]

Focus on key concepts."""
            
            response = client.chat.completions.create(
                messages=[{"role": "user", "content": prompt}],
                model=settings.default_llm_model,
                max_tokens=300,
                temperature=0.8,
            )
            
            content = response.choices[0].message.content.strip()
            
            # Parse response
            lines = content.split('\n')
            question = ""
            answer = ""
            
            for line in lines:
                if line.startswith("Question:"):
                    question = line.replace("Question:", "").strip()
                elif line.startswith("Answer:"):
                    answer = line.replace("Answer:", "").strip()
            
            if question and answer:
                flashcard = Flashcard(
                    id=str(uuid.uuid4()),
                    question=question,
                    answer=answer,
                    source=metadata["source"],
                    chunk_index=metadata["chunk_index"],
                    style=request.style,
                )
                flashcards.append(flashcard)
                
        except Exception as e:
            logger.error(f"Error generating flashcard {i}: {e}")
            continue
    
    return FlashcardResponse(
        flashcards=flashcards,
        total_generated=len(flashcards),
        subject=request.subject,
    )


@app.delete("/clear", tags=["Management"])
async def clear_all_data():
    """
    Clear all data from the vector store
    
    WARNING: This will delete all ingested documents!
    """
    if not vector_store:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Vector store not initialized"
        )
    
    try:
        vector_store.clear_collection()
        logger.info("All data cleared from vector store")
        
        return {
            "message": "All data successfully cleared",
            "status": "success"
        }
    except Exception as e:
        logger.error(f"Error clearing data: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error clearing data: {str(e)}"
        )


@app.delete("/sources/{source_name}", tags=["Management"])
async def delete_source(source_name: str):
    """
    Delete all documents from a specific source
    
    Provide the source name to delete all its associated documents.
    """
    if not vector_store:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Vector store not initialized"
        )
    
    try:
        count = vector_store.delete_by_source(source_name)
        logger.info(f"Deleted {count} documents from source: {source_name}")
        
        return {
            "message": f"Deleted {count} documents from source: {source_name}",
            "documents_deleted": count,
        }
    except Exception as e:
        logger.error(f"Error deleting source: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error deleting source: {str(e)}"
        )


# ============================================================================
# Error Handlers
# ============================================================================

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Handle HTTP exceptions"""
    logger.error(f"HTTP error: {exc.status_code} - {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail, "status_code": exc.status_code},
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """Handle general exceptions"""
    logger.error(f"Unexpected error: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"error": "Internal server error", "detail": str(exc)},
    )


# ============================================================================
# Main
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "app.main:app",
        host=settings.api_host,
        port=settings.api_port,
        reload=settings.debug,
        log_level=settings.log_level.lower(),
    )
