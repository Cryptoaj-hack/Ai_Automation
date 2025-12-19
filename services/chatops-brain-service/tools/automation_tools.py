"""Automation Rules Tools"""
import httpx
import os
from .base_tool import BaseTool

AUTOMATION_SERVICE_URL = os.getenv("AUTOMATION_SERVICE_URL", "http://automation-service:3008")

class CreateRuleTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "create_rule"
        self.description = "Setup automation rule"
        self.required_role = "manager"
        self.schema = {"required": ["trigger", "action"], "properties": {"trigger": {"type": "object"}, "action": {"type": "object"}, "conditions": {"type": "object"}}}

    async def execute(self, args, context):
        self.validate_args(args)
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{AUTOMATION_SERVICE_URL}/rules", json={**args, "agency_id": context["agency_id"]})
            response.raise_for_status()
        return response.json()

class PauseRuleTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "pause_rule"
        self.description = "Disable automation rule"
        self.required_role = "manager"
        self.schema = {"required": ["rule_id"]}

    async def execute(self, args, context):
        self.validate_args(args)
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{AUTOMATION_SERVICE_URL}/rules/{args['rule_id']}/pause", json={"agency_id": context["agency_id"]})
            response.raise_for_status()
        return response.json()

class ExecuteRuleTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "execute_rule"
        self.description = "Manually trigger rule"
        self.required_role = "manager"
        self.schema = {"required": ["rule_id"]}

    async def execute(self, args, context):
        self.validate_args(args)
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{AUTOMATION_SERVICE_URL}/rules/{args['rule_id']}/execute", json={"agency_id": context["agency_id"]})
            response.raise_for_status()
        return response.json()
