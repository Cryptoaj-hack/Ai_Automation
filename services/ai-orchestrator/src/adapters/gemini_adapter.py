from typing import Dict, Any
import os
from .unified import AIProvider

class GeminiProvider(AIProvider):
    def __init__(self, api_key: str = None, model: str = "gemini-1.5-pro", enabled: bool = True, priority: int = 80):
        super().__init__("Gemini", enabled, priority)
        self.api_key = api_key or os.getenv("GOOGLE_AI_API_KEY")
        self.model = model
        self.base_url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

    async def generate(self, prompt: str, **kwargs) -> Dict[str, Any]:
        import aiohttp

        url = f"{self.base_url}?key={self.api_key}"

        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": prompt}
                    ]
                }
            ],
            "generationConfig": {
                "temperature": kwargs.get("temperature", 0.7),
                "maxOutputTokens": kwargs.get("max_tokens", 500)
            }
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload) as response:
                if response.status != 200:
                    error_text = await response.text()
                    raise Exception(f"Gemini API error: {error_text}")

                data = await response.json()

                text = data["candidates"][0]["content"]["parts"][0]["text"]
                tokens = data.get("usageMetadata", {}).get("totalTokenCount", 0)

                return {
                    "text": text,
                    "tokens": tokens,
                    "model": self.model
                }

    async def health_check(self) -> bool:
        try:
            result = await self.generate("Hello", max_tokens=5)
            return True
        except:
            return False
