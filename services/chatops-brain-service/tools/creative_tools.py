"""Creative Generation Tools"""
import httpx
import os
from .base_tool import BaseTool

CREATIVE_SERVICE_URL = os.getenv("CREATIVE_SERVICE_URL", "http://creative-studio:3010")

class CreativeGenerateTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "creative_generate"
        self.description = "Generate image/video creatives"
        self.required_role = "manager"
        self.schema = {"required": ["prompt", "count"], "properties": {"prompt": {"type": "string"}, "count": {"type": "number"}, "type": {"type": "string"}}}

    async def execute(self, args, context):
        self.validate_args(args)
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{CREATIVE_SERVICE_URL}/generate", json={**args, "agency_id": context["agency_id"]})
            response.raise_for_status()
        return response.json()

class CreativeVariationsTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "creative_variations"
        self.description = "Create A/B test variations"
        self.required_role = "manager"
        self.schema = {"required": ["creative_id", "count"]}

    async def execute(self, args, context):
        self.validate_args(args)
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{CREATIVE_SERVICE_URL}/variations", json={**args, "agency_id": context["agency_id"]})
            response.raise_for_status()
        return response.json()

class CreativeEnhanceTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "creative_enhance"
        self.description = "Upscale/improve creative"
        self.required_role = "manager"
        self.schema = {"required": ["creative_id"]}

    async def execute(self, args, context):
        self.validate_args(args)
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{CREATIVE_SERVICE_URL}/enhance", json={**args, "agency_id": context["agency_id"]})
            response.raise_for_status()
        return response.json()
