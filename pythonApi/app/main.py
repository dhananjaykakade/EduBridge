import os
import uuid
from typing import List, Optional
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from groq import Groq
import requests
from bs4 import BeautifulSoup
from io import BytesIO
import PyPDF2
from sentence_transformers import SentenceTransformer
import numpy as np
import pickle
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="RAG API", description="RAG system for PDF and website content")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

store = None
emb_model = None
chunks = []

class IngestRequest(BaseModel):
    urls: Optional[List[str]] = None

class QueryRequest(BaseModel):
    query: str
    model_name: str = "llama-3.3-70b-versatile"
    top_k: int = 5

class QueryResponse(BaseModel):
    answer: str
    sources: List[str]
    chunks_used: int

class FlashcardRequest(BaseModel):
    subject: Optional[str] = None
    count: int = 10
    style: str = "question_answer"  # "question_answer" or "did_you_know"

class Flashcard(BaseModel):
    id: str
    question: str
    answer: str
    source: str
    chunk_index: int
    style: str

class FlashcardResponse(BaseModel):
    flashcards: List[Flashcard]
    total_generated: int
    subject: Optional[str] = None

class IngestResponse(BaseModel):
    message: str
    chunks_ingested: int
    total_chunks: int

def extract_text_from_pdf_bytes(file_bytes: bytes) -> str:
    reader = PyPDF2.PdfReader(BytesIO(file_bytes))
    texts = []
    for page in reader.pages:
        try:
            texts.append(page.extract_text() or "")
        except Exception:
            texts.append("")
    return "\n".join(texts)

def extract_text_from_url(url: str) -> str:
    headers = {"User-Agent": "Mozilla/5.0"}
    resp = requests.get(url, headers=headers, timeout=15)
    resp.raise_for_status()
    soup = BeautifulSoup(resp.text, "html.parser")
    for s in soup(["script", "style", "noscript"]):
        s.decompose()
    texts = [t.strip() for t in soup.stripped_strings]
    return "\n".join(texts)

def extract_text_from_pdf_url(url: str) -> str:
    """Extract text from a PDF file accessible via URL"""
    headers = {"User-Agent": "Mozilla/5.0"}
    resp = requests.get(url, headers=headers, timeout=15, stream=True)
    resp.raise_for_status()
    
    # Check if it's a PDF
    content_type = resp.headers.get('content-type', '').lower()
    if 'pdf' not in content_type and not url.lower().endswith('.pdf'):
        raise ValueError("URL does not appear to point to a PDF file")
    
    pdf_content = BytesIO(resp.content)
    reader = PyPDF2.PdfReader(pdf_content)
    texts = []
    for page in reader.pages:
        try:
            texts.append(page.extract_text() or "")
        except Exception:
            texts.append("")
    return "\n".join(texts)

def is_pdf_url(url: str) -> bool:
    """Check if a URL points to a PDF file"""
    try:
        url_lower = url.lower()
        if url_lower.endswith('.pdf'):
            return True
        
        # Check content-type with HEAD request
        response = requests.head(url, timeout=5, headers={"User-Agent": "Mozilla/5.0"})
        content_type = response.headers.get('content-type', '').lower()
        return 'application/pdf' in content_type
    except:
        return False

def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50):
    tokens = text.split()
    chunks = []
    i = 0
    while i < len(tokens):
        chunk = tokens[i:i + chunk_size]
        chunks.append(" ".join(chunk))
        i += chunk_size - overlap
    return chunks

class SimpleVectorStore:
    def __init__(self, dim: int, persist_path: str = "faiss_index"):
        self.dim = dim
        self.embeddings = []
        self.metadatas = []
        self.persist_path = persist_path
        self.index = None

    def add(self, embs: np.ndarray, metadatas: list):
        n = embs.shape[0]
        for i in range(n):
            self.embeddings.append(embs[i].astype(np.float32))
            self.metadatas.append(metadatas[i])

    def search(self, query_emb: np.ndarray, k: int = 5):
        query = query_emb.astype(np.float32).reshape(1, -1)
        results = []
        if len(self.embeddings) == 0:
            return []
        E = np.vstack(self.embeddings)
        dists = np.linalg.norm(E - query, axis=1)
        idxs = np.argsort(dists)[:k]
        for idx in idxs:
            results.append((self.metadatas[int(idx)], float(dists[int(idx)])))
        return results

    def save(self):
        with open(self.persist_path + "_meta.pkl", "wb") as f:
            pickle.dump({"metadatas": self.metadatas, "embeddings": self.embeddings}, f)

    def load(self):
        try:
            if os.path.exists(self.persist_path + "_meta.pkl"):
                with open(self.persist_path + "_meta.pkl", "rb") as f:
                    data = pickle.load(f)
                self.metadatas = data["metadatas"]
                self.embeddings = data["embeddings"]
                return True
        except:
            pass
        return False

@app.on_event("startup")
async def startup_event():
    global emb_model, store
    emb_model = SentenceTransformer("all-MiniLM-L6-v2")
    dim = emb_model.get_sentence_embedding_dimension()
    store = SimpleVectorStore(dim=dim, persist_path="faiss_index")
    store.load()

@app.post("/ingest/pdf", response_model=IngestResponse)
async def ingest_pdf(files: List[UploadFile] = File(...)):
    global store, chunks, emb_model
    
    if not files:
        raise HTTPException(status_code=400, detail="No files provided")
    
    texts_to_chunk = []
    sources = []
    
    for file in files:
        try:
            content = await file.read()
            txt = extract_text_from_pdf_bytes(content)
            if txt.strip():
                texts_to_chunk.append(txt)
                sources.append(file.filename)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error reading {file.filename}: {str(e)}")
    
    return process_texts(texts_to_chunk, sources)

@app.post("/ingest/url", response_model=IngestResponse)
async def ingest_url(request: IngestRequest):
    global store, chunks, emb_model
    
    if not request.urls:
        raise HTTPException(status_code=400, detail="No URLs provided")
    
    texts_to_chunk = []
    sources = []
    
    for url in request.urls:
        try:
            # Auto-detect PDF URLs and handle them differently
            if is_pdf_url(url):
                site_text = extract_text_from_pdf_url(url)
            else:
                site_text = extract_text_from_url(url)
                
            if site_text.strip():
                texts_to_chunk.append(site_text)
                sources.append(url)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error fetching URL {url}: {str(e)}")
    
    return process_texts(texts_to_chunk, sources)

def process_texts(texts_to_chunk, sources):
    global store, chunks, emb_model
    
    if not texts_to_chunk:
        raise HTTPException(status_code=400, detail="No valid text content found")
    
    new_chunks = []
    metadatas = []
    
    for text, src in zip(texts_to_chunk, sources):
        parts = chunk_text(text, chunk_size=400, overlap=60)
        for i, p in enumerate(parts):
            new_chunks.append(p)
            metadatas.append({"source": src, "chunk_index": i, "text": p})
    
    embeddings = emb_model.encode(new_chunks, convert_to_numpy=True, show_progress_bar=False)
    store.add(embeddings, metadatas)
    store.save()
    chunks.extend(metadatas)
    
    return IngestResponse(
        message=f"Ingested {len(new_chunks)} chunks",
        chunks_ingested=len(new_chunks),
        total_chunks=len(chunks)
    )

@app.post("/query", response_model=QueryResponse)
async def query_rag(request: QueryRequest):
    global store, emb_model
    
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    
    if not store or not chunks:
        raise HTTPException(status_code=400, detail="No documents ingested yet")
    
    q_emb = emb_model.encode([request.query], convert_to_numpy=True)[0]
    hits = store.search(q_emb, k=request.top_k)
    
    context_texts = []
    sources_for_display = []
    
    for hit in hits:
        meta, dist = hit
        context_texts.append(meta["text"])
        sources_for_display.append(f"{meta['source']} (chunk {meta['chunk_index']})")
    
    context_combined = "\n\n---\n\n".join(context_texts)
    
    prompt = f"""You are a helpful assistant. Use the provided CONTEXT to answer the question. 
If the answer is not in the context, say you don't know.

CONTEXT:
{context_combined}

QUESTION:
{request.query}

Answer concisely and cite the source chunks."""
    
    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not configured")
    
    try:
        client = Groq(api_key=api_key)
        resp = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=request.model_name,
            max_tokens=512,
        )
        answer_text = resp.choices[0].message.content
        
        return QueryResponse(
            answer=answer_text,
            sources=sources_for_display,
            chunks_used=len(context_texts)
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error from Groq API: {str(e)}")

@app.get("/status")
async def get_status():
    return {
        "chunks_ingested": len(chunks),
        "embedding_model_loaded": emb_model is not None,
        "vector_store_loaded": store is not None
    }

@app.post("/generate-flashcards", response_model=FlashcardResponse)
async def generate_flashcards(request: FlashcardRequest):
    global store, chunks, emb_model
    
    if not store or not chunks:
        raise HTTPException(status_code=400, detail="No documents ingested yet")
    
    # Filter chunks by subject if specified
    available_chunks = chunks
    if request.subject:
        # Simple subject filtering - you can enhance this logic
        available_chunks = [
            chunk for chunk in chunks 
            if request.subject.lower() in chunk.get("source", "").lower() or 
               request.subject.lower() in chunk.get("text", "").lower()
        ]
    
    if not available_chunks:
        raise HTTPException(status_code=400, detail=f"No chunks found for subject: {request.subject}")
    
    # Select random chunks for flashcard generation
    import random
    selected_chunks = random.sample(
        available_chunks, 
        min(request.count, len(available_chunks))
    )
    
    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not configured")
    
    client = Groq(api_key=api_key)
    flashcards = []
    
    for chunk in selected_chunks:
        try:
            if request.style == "did_you_know":
                prompt = f"""Based on the following text, create a "Did You Know?" style flashcard.

TEXT:
{chunk['text']}

Create a flashcard in this format:
Question: Did you know that [interesting fact from the text]?
Answer: [Detailed explanation with context from the text]

Make it engaging and educational. Focus on the most interesting or surprising information from the text."""
            else:  # question_answer style
                prompt = f"""Based on the following text, create a question and answer flashcard for studying.

TEXT:
{chunk['text']}

Create a flashcard in this format:
Question: [A clear, specific question about key information in the text]
Answer: [A concise but complete answer based on the text]

Make the question test important concepts or facts from the text."""
            
            resp = client.chat.completions.create(
                messages=[{"role": "user", "content": prompt}],
                model="llama-3.3-70b-versatile",
                max_tokens=300,
            )
            
            content = resp.choices[0].message.content.strip()
            
            # Parse the response to extract question and answer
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
                    source=chunk["source"],
                    chunk_index=chunk["chunk_index"],
                    style=request.style
                )
                flashcards.append(flashcard)
                
        except Exception as e:
            print(f"Error generating flashcard for chunk {chunk['chunk_index']}: {str(e)}")
            continue
    
    return FlashcardResponse(
        flashcards=flashcards,
        total_generated=len(flashcards),
        subject=request.subject
    )

@app.delete("/clear")
async def clear_data():
    global chunks, store
    chunks = []
    dim = emb_model.get_sentence_embedding_dimension() if emb_model else 384
    store = SimpleVectorStore(dim=dim, persist_path="faiss_index")
    try:
        os.remove("faiss_index_meta.pkl")
    except:
        pass
    return {"message": "All data cleared"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)