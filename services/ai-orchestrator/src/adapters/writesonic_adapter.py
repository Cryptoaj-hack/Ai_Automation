from typing import Dict, Any
import os
from .unified import AIProvider

class WritesonicProvider(AIProvider):
    def __init__(self, api_key: str = None, enabled: bool = True, priority: int = 70):
        super().__init__("Writesonic", enabled, priority)
        self.api_key = api_key or os.getenv("WRITESONIC_API_KEY")
        self.base_url = "https://api.writesonic.com/v2/business/content/chatsonic"

    async def generate(self, prompt: str, **kwargs) -> Dict[str, Any]:
        import aiohttp

        headers = {
            "X-API-KEY": self.api_key,
            "Content-Type": "application/json"
        }

        payload = {
            "enable_google_results": False,
            "enable_memory": False,
            "input_text": prompt,
            "history_data": []
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(self.base_url, headers=headers, json=payload) as response:
                if response.status != 200:
                    error_text = await response.text()
                    raise Exception(f"Writesonic API error: {error_text}")

                data = await response.json()

                return {
                    "text": data.get("message", ""),
                    "tokens": len(data.get("message", "").split()) * 2,
                    "model": "chatsonic"
                }

    async def health_check(self) -> bool:
        try:
            result = await self.generate("Hello", max_tokens=5)
            return True
        except:
            return False
