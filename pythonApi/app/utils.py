"""
Utility functions for text processing and caching
"""
import hashlib
import logging
from typing import List, Optional
import requests
from bs4 import BeautifulSoup
from io import BytesIO
import PyPDF2

from app.config import settings

logger = logging.getLogger(__name__)


def extract_text_from_pdf_bytes(file_bytes: bytes) -> str:
    """Extract text from PDF bytes"""
    try:
        reader = PyPDF2.PdfReader(BytesIO(file_bytes))
        texts = []
        
        for page_num, page in enumerate(reader.pages):
            try:
                text = page.extract_text()
                if text and text.strip():
                    texts.append(text)
            except Exception as e:
                logger.warning(f"Error extracting text from page {page_num}: {e}")
                continue
        
        result = "\n".join(texts)
        logger.info(f"Extracted {len(result)} characters from PDF")
        return result
        
    except Exception as e:
        logger.error(f"Error reading PDF: {e}")
        raise ValueError(f"Failed to extract text from PDF: {e}")


def extract_text_from_url(url: str) -> str:
    """Extract text from a web URL"""
    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
        response = requests.get(url, headers=headers, timeout=15)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.text, "html.parser")
        
        # Remove unwanted elements
        for element in soup(["script", "style", "noscript", "iframe", "nav", "footer"]):
            element.decompose()
        
        # Extract text
        texts = [text.strip() for text in soup.stripped_strings if len(text.strip()) > 10]
        result = "\n".join(texts)
        
        logger.info(f"Extracted {len(result)} characters from URL: {url}")
        return result
        
    except Exception as e:
        logger.error(f"Error extracting text from URL {url}: {e}")
        raise ValueError(f"Failed to extract text from URL: {e}")


def extract_text_from_pdf_url(url: str) -> str:
    """Extract text from a PDF accessible via URL"""
    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
        response = requests.get(url, headers=headers, timeout=15, stream=True)
        response.raise_for_status()
        
        # Verify it's a PDF
        content_type = response.headers.get('content-type', '').lower()
        if 'pdf' not in content_type and not url.lower().endswith('.pdf'):
            raise ValueError("URL does not point to a PDF file")
        
        return extract_text_from_pdf_bytes(response.content)
        
    except Exception as e:
        logger.error(f"Error extracting PDF from URL {url}: {e}")
        raise


def is_pdf_url(url: str) -> bool:
    """Check if URL points to a PDF"""
    try:
        url_lower = url.lower()
        if url_lower.endswith('.pdf'):
            return True
        
        # Check with HEAD request
        response = requests.head(
            url,
            timeout=5,
            headers={"User-Agent": "Mozilla/5.0"},
            allow_redirects=True
        )
        content_type = response.headers.get('content-type', '').lower()
        return 'application/pdf' in content_type
        
    except Exception as e:
        logger.warning(f"Error checking if URL is PDF: {e}")
        return False


def chunk_text(
    text: str,
    chunk_size: Optional[int] = None,
    overlap: Optional[int] = None
) -> List[str]:
    """
    Split text into overlapping chunks
    
    Args:
        text: Text to chunk
        chunk_size: Size of each chunk in tokens (words)
        overlap: Number of overlapping tokens between chunks
        
    Returns:
        List of text chunks
    """
    chunk_size = chunk_size or settings.chunk_size
    overlap = overlap or settings.chunk_overlap
    
    # Split by whitespace
    tokens = text.split()
    
    if len(tokens) <= chunk_size:
        return [text]
    
    chunks = []
    i = 0
    
    while i < len(tokens):
        # Get chunk
        chunk_tokens = tokens[i:i + chunk_size]
        chunk = " ".join(chunk_tokens)
        chunks.append(chunk)
        
        # Move forward with overlap
        i += chunk_size - overlap
        
        # Prevent infinite loop
        if i <= 0:
            i = chunk_size
    
    logger.info(f"Split text into {len(chunks)} chunks")
    return chunks


def compute_text_hash(text: str) -> str:
    """Compute SHA256 hash of text for deduplication"""
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def sanitize_filename(filename: str) -> str:
    """Sanitize filename for safe storage"""
    import re
    # Remove or replace unsafe characters
    filename = re.sub(r'[<>:"/\\|?*]', '_', filename)
    # Limit length
    if len(filename) > 255:
        name, ext = filename.rsplit('.', 1) if '.' in filename else (filename, '')
        filename = name[:250] + (f'.{ext}' if ext else '')
    return filename


def estimate_tokens(text: str) -> int:
    """Rough estimate of token count"""
    # Simple approximation: ~4 characters per token
    return len(text) // 4
