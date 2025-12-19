from abc import ABC, abstractmethod
from typing import Optional, Dict, List, Any
import asyncio
import time
from datetime import datetime

class AIProvider(ABC):
    def __init__(self, name: str, enabled: bool = True, priority: int = 0):
        self.name = name
        self.enabled = enabled
        self.priority = priority
        self.max_retries = 3
        self.timeout = 30

    @abstractmethod
    async def generate(self, prompt: str, **kwargs) -> Dict[str, Any]:
        pass

    @abstractmethod
    async def health_check(self) -> bool:
        pass

    async def generate_with_retry(self, prompt: str, **kwargs) -> Dict[str, Any]:
        for attempt in range(self.max_retries):
            try:
                start_time = time.time()
                result = await asyncio.wait_for(
                    self.generate(prompt, **kwargs),
                    timeout=self.timeout
                )
                elapsed_time = time.time() - start_time

                return {
                    "success": True,
                    "provider": self.name,
                    "text": result.get("text", ""),
                    "tokens": result.get("tokens", 0),
                    "elapsed_time": elapsed_time,
                    "attempt": attempt + 1
                }
            except asyncio.TimeoutError:
                if attempt == self.max_retries - 1:
                    return {
                        "success": False,
                        "provider": self.name,
                        "error": "Timeout",
                        "attempt": attempt + 1
                    }
            except Exception as e:
                if attempt == self.max_retries - 1:
                    return {
                        "success": False,
                        "provider": self.name,
                        "error": str(e),
                        "attempt": attempt + 1
                    }
                await asyncio.sleep(2 ** attempt)

class AIOrchestrator:
    def __init__(self):
        self.providers: List[AIProvider] = []
        self.usage_log = []

    def register_provider(self, provider: AIProvider):
        self.providers.append(provider)
        self.providers.sort(key=lambda p: p.priority, reverse=True)

    def get_provider(self, name: str) -> Optional[AIProvider]:
        for provider in self.providers:
            if provider.name.lower() == name.lower():
                return provider
        return None

    def get_enabled_providers(self) -> List[AIProvider]:
        return [p for p in self.providers if p.enabled]

    async def generate(self, prompt: str, provider_name: Optional[str] = None, **kwargs) -> Dict[str, Any]:
        if provider_name:
            provider = self.get_provider(provider_name)
            if provider and provider.enabled:
                result = await provider.generate_with_retry(prompt, **kwargs)
                self.log_usage(result)
                return result
            return {"success": False, "error": f"Provider {provider_name} not available"}

        enabled_providers = self.get_enabled_providers()
        if not enabled_providers:
            return {"success": False, "error": "No providers enabled"}

        for provider in enabled_providers:
            result = await provider.generate_with_retry(prompt, **kwargs)
            if result.get("success"):
                self.log_usage(result)
                return result

        return {"success": False, "error": "All providers failed"}

    def log_usage(self, result: Dict[str, Any]):
        self.usage_log.append({
            "timestamp": datetime.now().isoformat(),
            "provider": result.get("provider"),
            "success": result.get("success"),
            "tokens": result.get("tokens", 0),
            "elapsed_time": result.get("elapsed_time", 0)
        })

    def get_usage_stats(self) -> Dict[str, Any]:
        if not self.usage_log:
            return {"total_requests": 0}

        total_requests = len(self.usage_log)
        successful_requests = sum(1 for log in self.usage_log if log["success"])
        total_tokens = sum(log["tokens"] for log in self.usage_log)

        provider_stats = {}
        for log in self.usage_log:
            provider = log["provider"]
            if provider not in provider_stats:
                provider_stats[provider] = {
                    "requests": 0,
                    "successful": 0,
                    "tokens": 0
                }
            provider_stats[provider]["requests"] += 1
            if log["success"]:
                provider_stats[provider]["successful"] += 1
            provider_stats[provider]["tokens"] += log["tokens"]

        return {
            "total_requests": total_requests,
            "successful_requests": successful_requests,
            "total_tokens": total_tokens,
            "providers": provider_stats
        }
