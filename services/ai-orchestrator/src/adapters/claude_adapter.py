from typing import Dict, Any
import os
from .unified import AIProvider

class ClaudeProvider(AIProvider):
    def __init__(self, api_key: str = None, model: str = "claude-3-5-sonnet-20241022", enabled: bool = True, priority: int = 90):
        super().__init__("Claude", enabled, priority)
        self.api_key = api_key or os.getenv("ANTHROPIC_API_KEY")
        self.model = model
        self.base_url = "https://api.anthropic.com/v1/messages"

    async def generate(self, prompt: str, **kwargs) -> Dict[str, Any]:
        import aiohttp

        headers = {
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json"
        }

        payload = {
            "model": kwargs.get("model", self.model),
            "messages": [
                {"role": "user", "content": prompt}
            ],
            "max_tokens": kwargs.get("max_tokens", 500),
            "temperature": kwargs.get("temperature", 0.7)
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(self.base_url, headers=headers, json=payload) as response:
                if response.status != 200:
                    error_text = await response.text()
                    raise Exception(f"Claude API error: {error_text}")

                data = await response.json()

                return {
                    "text": data["content"][0]["text"],
                    "tokens": data["usage"]["input_tokens"] + data["usage"]["output_tokens"],
                    "model": data["model"]
                }

    async def health_check(self) -> bool:
        try:
            result = await self.generate("Hello", max_tokens=5)
            return True
        except:
            return False
