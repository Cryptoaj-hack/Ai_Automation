"""
Memory Service - Vector-based conversation memory and context retrieval
"""

import httpx
import logging
import os
from typing import List, Dict, Optional
from supabase import create_client

logger = logging.getLogger(__name__)


class MemoryService:
    """
    Stores and retrieves conversation context using embeddings
    """

    def __init__(self):
        self.supabase = create_client(
            os.getenv("SUPABASE_URL"),
            os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        )
        self.embeddings_url = os.getenv("EMBEDDINGS_URL", "http://embeddings-service:8190/embed")

    async def store_message(
        self,
        agency_id: str,
        user_id: str,
        content: str,
        role: str,
        conversation_id: Optional[str] = None,
        metadata: Optional[Dict] = None
    ):
        """
        Store message and generate embedding
        """
        try:
            # Generate embedding
            embedding = await self._generate_embedding(content)

            # Store in chatops_memory
            self.supabase.table("chatops_memory").insert({
                "agency_id": agency_id,
                "user_id": user_id if role == "user" else None,
                "content": content,
                "embedding": embedding,
                "metadata": metadata or {}
            }).execute()

            # Store in chatops_messages if conversation_id provided
            if conversation_id:
                self.supabase.table("chatops_messages").insert({
                    "conversation_id": conversation_id,
                    "role": role,
                    "content": content,
                    "metadata": metadata or {}
                }).execute()

        except Exception as e:
            logger.error(f"Error storing message: {str(e)}")

    async def retrieve_context(
        self,
        agency_id: str,
        query: str,
        limit: int = 5,
        similarity_threshold: float = 0.7
    ) -> str:
        """
        Retrieve relevant context using semantic search
        """
        try:
            # Generate query embedding
            query_embedding = await self._generate_embedding(query)

            # Search similar memories
            result = self.supabase.rpc(
                "search_chatops_memory",
                {
                    "query_embedding": query_embedding,
                    "match_agency_id": agency_id,
                    "match_count": limit,
                    "similarity_threshold": similarity_threshold
                }
            ).execute()

            if result.data:
                # Format context
                context_items = []
                for item in result.data:
                    context_items.append(f"- {item['content']}")

                return "\n".join(context_items)

            return ""

        except Exception as e:
            logger.error(f"Error retrieving context: {str(e)}")
            return ""

    async def get_conversation_history(
        self,
        conversation_id: str,
        limit: int = 10
    ) -> List[Dict]:
        """
        Get conversation history
        """
        try:
            result = self.supabase.table("chatops_messages") \
                .select("*") \
                .eq("conversation_id", conversation_id) \
                .order("created_at", desc=False) \
                .limit(limit) \
                .execute()

            return result.data if result.data else []

        except Exception as e:
            logger.error(f"Error getting history: {str(e)}")
            return []

    async def _generate_embedding(self, text: str) -> List[float]:
        """
        Generate embedding vector for text
        """
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(
                    self.embeddings_url,
                    json={"texts": [text], "normalize": True}
                )
                response.raise_for_status()

            result = response.json()
            return result["embeddings"][0]

        except Exception as e:
            logger.error(f"Error generating embedding: {str(e)}")
            # Return zero vector as fallback
            return [0.0] * 1024

    async def check_health(self) -> str:
        """
        Check embeddings service health
        """
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(
                    self.embeddings_url.replace("/embed", "/health"),
                    timeout=5.0
                )
                return "up" if response.status_code == 200 else "down"
        except:
            return "down"
