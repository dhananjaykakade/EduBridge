"""
Vector store implementation using Qdrant
"""
import logging
from typing import List, Dict, Optional, Tuple
import numpy as np
from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    VectorParams,
    PointStruct,
    Filter,
    FieldCondition,
    MatchValue,
    SearchRequest,
)
from qdrant_client.http import models
import uuid

from app.config import settings

logger = logging.getLogger(__name__)


class QdrantVectorStore:
    """Production-ready vector store using Qdrant"""
    
    def __init__(self, collection_name: Optional[str] = None):
        self.collection_name = collection_name or settings.qdrant_collection_name
        self.dimension = settings.embedding_dimension
        
        # Initialize Qdrant client
        try:
            if settings.qdrant_prefer_grpc:
                self.client = QdrantClient(
                    host=settings.qdrant_host,
                    grpc_port=settings.qdrant_grpc_port,
                    prefer_grpc=True,
                )
            else:
                self.client = QdrantClient(
                    host=settings.qdrant_host,
                    port=settings.qdrant_port,
                )
            
            logger.info(f"Connected to Qdrant at {settings.qdrant_host}:{settings.qdrant_port}")
            self._ensure_collection()
            
        except Exception as e:
            logger.error(f"Failed to connect to Qdrant: {e}")
            raise
    
    def _ensure_collection(self):
        """Create collection if it doesn't exist"""
        try:
            collections = self.client.get_collections().collections
            collection_names = [c.name for c in collections]
            
            if self.collection_name not in collection_names:
                self.client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=VectorParams(
                        size=self.dimension,
                        distance=Distance.COSINE,
                    ),
                )
                logger.info(f"Created collection: {self.collection_name}")
            else:
                logger.info(f"Collection {self.collection_name} already exists")
                
        except Exception as e:
            logger.error(f"Error ensuring collection: {e}")
            raise
    
    def add_documents(
        self,
        embeddings: np.ndarray,
        metadatas: List[Dict],
        batch_size: int = 100
    ) -> int:
        """
        Add documents with embeddings to Qdrant
        
        Args:
            embeddings: Numpy array of embeddings
            metadatas: List of metadata dictionaries
            batch_size: Number of documents to upload at once
            
        Returns:
            Number of documents added
        """
        try:
            points = []
            
            for i, (embedding, metadata) in enumerate(zip(embeddings, metadatas)):
                point_id = str(uuid.uuid4())
                
                # Prepare payload
                payload = {
                    "text": metadata.get("text", ""),
                    "source": metadata.get("source", ""),
                    "chunk_index": metadata.get("chunk_index", i),
                    "metadata": metadata,
                }
                
                points.append(
                    PointStruct(
                        id=point_id,
                        vector=embedding.tolist(),
                        payload=payload,
                    )
                )
                
                # Upload in batches
                if len(points) >= batch_size:
                    self.client.upsert(
                        collection_name=self.collection_name,
                        points=points,
                    )
                    points = []
            
            # Upload remaining points
            if points:
                self.client.upsert(
                    collection_name=self.collection_name,
                    points=points,
                )
            
            logger.info(f"Added {len(embeddings)} documents to Qdrant")
            return len(embeddings)
            
        except Exception as e:
            logger.error(f"Error adding documents to Qdrant: {e}")
            raise
    
    def search(
        self,
        query_embedding: np.ndarray,
        top_k: int = 5,
        filter_dict: Optional[Dict] = None,
    ) -> List[Tuple[Dict, float]]:
        """
        Search for similar documents
        
        Args:
            query_embedding: Query vector
            top_k: Number of results to return
            filter_dict: Optional filters (e.g., {"source": "file.pdf"})
            
        Returns:
            List of tuples (metadata, score)
        """
        try:
            # Prepare filter if provided
            query_filter = None
            if filter_dict:
                conditions = []
                for key, value in filter_dict.items():
                    conditions.append(
                        FieldCondition(
                            key=key,
                            match=MatchValue(value=value),
                        )
                    )
                query_filter = Filter(must=conditions)
            
            # Perform search
            search_result = self.client.search(
                collection_name=self.collection_name,
                query_vector=query_embedding.tolist(),
                limit=top_k,
                query_filter=query_filter,
            )
            
            # Format results
            results = []
            for scored_point in search_result:
                metadata = scored_point.payload.get("metadata", {})
                score = scored_point.score
                results.append((metadata, score))
            
            logger.info(f"Search returned {len(results)} results")
            return results
            
        except Exception as e:
            logger.error(f"Error searching in Qdrant: {e}")
            raise
    
    def delete_by_source(self, source: str) -> int:
        """Delete all documents from a specific source"""
        try:
            # Get points with matching source
            scroll_result = self.client.scroll(
                collection_name=self.collection_name,
                scroll_filter=Filter(
                    must=[
                        FieldCondition(
                            key="source",
                            match=MatchValue(value=source),
                        )
                    ]
                ),
                limit=1000,
            )
            
            point_ids = [point.id for point in scroll_result[0]]
            
            if point_ids:
                self.client.delete(
                    collection_name=self.collection_name,
                    points_selector=models.PointIdsList(
                        points=point_ids,
                    ),
                )
            
            logger.info(f"Deleted {len(point_ids)} documents from source: {source}")
            return len(point_ids)
            
        except Exception as e:
            logger.error(f"Error deleting documents: {e}")
            raise
    
    def get_collection_info(self) -> Dict:
        """Get information about the collection"""
        try:
            info = self.client.get_collection(collection_name=self.collection_name)
            return {
                "name": self.collection_name,
                "vectors_count": info.vectors_count,
                "points_count": info.points_count,
                "status": info.status,
            }
        except Exception as e:
            logger.error(f"Error getting collection info: {e}")
            raise
    
    def clear_collection(self) -> bool:
        """Clear all documents from the collection"""
        try:
            self.client.delete_collection(collection_name=self.collection_name)
            self._ensure_collection()
            logger.info(f"Cleared collection: {self.collection_name}")
            return True
        except Exception as e:
            logger.error(f"Error clearing collection: {e}")
            raise
    
    def list_sources(self) -> List[str]:
        """List all unique sources in the collection"""
        try:
            # Scroll through all points and collect unique sources
            sources = set()
            offset = None
            
            while True:
                scroll_result, offset = self.client.scroll(
                    collection_name=self.collection_name,
                    limit=100,
                    offset=offset,
                    with_payload=True,
                    with_vectors=False,
                )
                
                for point in scroll_result:
                    source = point.payload.get("source")
                    if source:
                        sources.add(source)
                
                if offset is None:
                    break
            
            return sorted(list(sources))
            
        except Exception as e:
            logger.error(f"Error listing sources: {e}")
            raise
