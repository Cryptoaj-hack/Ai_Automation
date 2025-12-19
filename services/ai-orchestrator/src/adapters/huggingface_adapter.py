from typing import Dict, Any
import os
from .unified import AIProvider

class HuggingFaceProvider(AIProvider):
    def __init__(self, api_key: str = None, model: str = "meta-llama/Llama-3.2-3B-Instruct", enabled: bool = True, priority: int = 60):
        super().__init__("HuggingFace", enabled, priority)
        self.api_key = api_key or os.getenv("HUGGINGFACE_API_KEY")
        self.model = model
        self.base_url = f"https://api-inference.huggingface.co/models/{model}"

    async def generate(self, prompt: str, **kwargs) -> Dict[str, Any]:
        import aiohttp

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "inputs": prompt,
            "parameters": {
                "max_new_tokens": kwargs.get("max_tokens", 500),
                "temperature": kwargs.get("temperature", 0.7),
                "return_full_text": False
            }
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(self.base_url, headers=headers, json=payload) as response:
                if response.status != 200:
                    error_text = await response.text()
                    raise Exception(f"HuggingFace API error: {error_text}")

                data = await response.json()

                if isinstance(data, list) and len(data) > 0:
                    text = data[0].get("generated_text", "")
                else:
                    text = data.get("generated_text", "")

                return {
                    "text": text,
                    "tokens": len(text.split()) * 2,
                    "model": self.model
                }

    async def health_check(self) -> bool:
        try:
            result = await self.generate("Hello", max_tokens=5)
            return True
        except:
            return False
