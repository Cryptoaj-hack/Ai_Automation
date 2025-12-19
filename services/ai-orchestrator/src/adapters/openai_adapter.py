from typing import Dict, Any
import os
import json
from .unified import AIProvider

class OpenAIProvider(AIProvider):
    def __init__(self, api_key: str = None, model: str = "gpt-4o", enabled: bool = True, priority: int = 100):
        super().__init__("OpenAI", enabled, priority)
        self.api_key = api_key or os.getenv("OPENAI_API_KEY")
        self.model = model
        self.base_url = "https://api.openai.com/v1/chat/completions"

    async def generate(self, prompt: str, **kwargs) -> Dict[str, Any]:
        import aiohttp

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": kwargs.get("model", self.model),
            "messages": [
                {"role": "system", "content": "You are an expert advertising copywriter."},
                {"role": "user", "content": prompt}
            ],
            "temperature": kwargs.get("temperature", 0.7),
            "max_tokens": kwargs.get("max_tokens", 500)
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(self.base_url, headers=headers, json=payload) as response:
                if response.status != 200:
                    error_text = await response.text()
                    raise Exception(f"OpenAI API error: {error_text}")

                data = await response.json()

                return {
                    "text": data["choices"][0]["message"]["content"],
                    "tokens": data["usage"]["total_tokens"],
                    "model": data["model"]
                }

    async def health_check(self) -> bool:
        try:
            result = await self.generate("Hello", max_tokens=5)
            return True
        except:
            return False
