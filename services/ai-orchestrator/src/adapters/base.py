from abc import ABC, abstractmethod
from typing import Dict, Any, List

class LLMAdapter(ABC):
    @abstractmethod
    async def generate(self, prompt: str, **kwargs) -> str:
        pass

    @abstractmethod
    async def generate_variants(self, prompt: str, num_variants: int = 3, **kwargs) -> List[str]:
        pass
