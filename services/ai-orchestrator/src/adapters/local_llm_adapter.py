from typing import Dict, Any
import os
from .unified import AIProvider

class LocalLLMProvider(AIProvider):
    def __init__(self, base_url: str = None, model: str = "llama3", enabled: bool = True, priority: int = 110):
        super().__init__("LocalLLM", enabled, priority)
        self.base_url = base_url or os.getenv("LOCAL_LLM_URL", "http://localhost:11434")
        self.model = model
        self.engine = os.getenv("LOCAL_LLM_ENGINE", "ollama")

    async def generate(self, prompt: str, **kwargs) -> Dict[str, Any]:
        import aiohttp

        if self.engine == "ollama":
            return await self._generate_ollama(prompt, **kwargs)
        elif self.engine == "vllm":
            return await self._generate_vllm(prompt, **kwargs)
        else:
            return await self._generate_ollama(prompt, **kwargs)

    async def _generate_ollama(self, prompt: str, **kwargs) -> Dict[str, Any]:
        import aiohttp

        url = f"{self.base_url}/api/generate"

        payload = {
            "model": kwargs.get("model", self.model),
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": kwargs.get("temperature", 0.7),
                "num_predict": kwargs.get("max_tokens", 500)
            }
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, timeout=aiohttp.ClientTimeout(total=60)) as response:
                if response.status != 200:
                    error_text = await response.text()
                    raise Exception(f"Ollama API error: {error_text}")

                data = await response.json()

                return {
                    "text": data.get("response", ""),
                    "tokens": data.get("eval_count", 0) + data.get("prompt_eval_count", 0),
                    "model": data.get("model", self.model)
                }

    async def _generate_vllm(self, prompt: str, **kwargs) -> Dict[str, Any]:
        import aiohttp

        url = f"{self.base_url}/v1/completions"

        payload = {
            "model": kwargs.get("model", self.model),
            "prompt": prompt,
            "max_tokens": kwargs.get("max_tokens", 500),
            "temperature": kwargs.get("temperature", 0.7)
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload) as response:
                if response.status != 200:
                    error_text = await response.text()
                    raise Exception(f"vLLM API error: {error_text}")

                data = await response.json()

                return {
                    "text": data["choices"][0]["text"],
                    "tokens": data["usage"]["total_tokens"],
                    "model": data["model"]
                }

    async def health_check(self) -> bool:
        try:
            import aiohttp
            url = f"{self.base_url}/api/tags" if self.engine == "ollama" else f"{self.base_url}/health"
            async with aiohttp.ClientSession() as session:
                async with session.get(url, timeout=aiohttp.ClientTimeout(total=5)) as response:
                    return response.status == 200
        except:
            return False
