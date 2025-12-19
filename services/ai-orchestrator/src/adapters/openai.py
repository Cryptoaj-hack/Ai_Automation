from typing import List
import httpx
from .base import LLMAdapter
from ..config import settings


class OpenAIAdapter(LLMAdapter):
    def __init__(self):
        self.api_key = settings.openai_api_key
        self.base_url = "https://api.openai.com/v1"

    async def generate(self, prompt: str, **kwargs) -> str:
        model = kwargs.get("model", "gpt-3.5-turbo")
        temperature = kwargs.get("temperature", 0.7)
        max_tokens = kwargs.get("max_tokens", 500)

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": model,
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": temperature,
                    "max_tokens": max_tokens
                },
                timeout=30.0
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    async def generate_variants(self, prompt: str, num_variants: int = 3, **kwargs) -> List[str]:
        variants = []
        for i in range(num_variants):
            variant = await self.generate(prompt, **kwargs)
            variants.append(variant)
        return variants
