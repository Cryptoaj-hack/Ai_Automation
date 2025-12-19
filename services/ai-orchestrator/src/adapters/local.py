from typing import List
import httpx
from .base import LLMAdapter
from ..config import settings


class LocalLLMAdapter(LLMAdapter):
    def __init__(self):
        self.base_url = settings.local_llm_url

    async def generate(self, prompt: str, **kwargs) -> str:
        temperature = kwargs.get("temperature", 0.7)
        max_tokens = kwargs.get("max_tokens", 500)

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/generate",
                    json={
                        "prompt": prompt,
                        "temperature": temperature,
                        "max_tokens": max_tokens
                    },
                    timeout=30.0
                )
                response.raise_for_status()
                data = response.json()
                return data.get("text", "")
        except Exception as e:
            return f"Local LLM unavailable: {str(e)}"

    async def generate_variants(self, prompt: str, num_variants: int = 3, **kwargs) -> List[str]:
        variants = []
        for i in range(num_variants):
            variant = await self.generate(prompt, **kwargs)
            variants.append(variant)
        return variants
