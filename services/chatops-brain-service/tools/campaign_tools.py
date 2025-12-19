"""
Campaign Management Tools
"""

import httpx
import os
from .base_tool import BaseTool


CAMPAIGNS_SERVICE_URL = os.getenv("CAMPAIGNS_SERVICE_URL", "http://campaigns-service:3003")


class CampaignCreateTool(BaseTool):
    """Create new campaign"""

    def __init__(self):
        super().__init__()
        self.name = "campaign_create"
        self.description = "Create a new advertising campaign"
        self.required_role = "manager"
        self.schema = {
            "required": ["name", "objective", "budget"],
            "properties": {
                "name": {"type": "string"},
                "objective": {"type": "string"},
                "budget": {"type": "number"},
                "target_audience": {"type": "object"},
                "schedule": {"type": "object"}
            }
        }

    async def execute(self, args, context):
        self.validate_args(args)

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{CAMPAIGNS_SERVICE_URL}/campaigns",
                json={
                    **args,
                    "agency_id": context["agency_id"],
                    "user_id": context["user_id"]
                }
            )
            response.raise_for_status()

        return response.json()


class CampaignPublishTool(BaseTool):
    """Publish campaign to platform"""

    def __init__(self):
        super().__init__()
        self.name = "campaign_publish"
        self.description = "Publish a draft campaign to advertising platform"
        self.required_role = "manager"
        self.schema = {
            "required": ["campaign_id", "platform"],
            "properties": {
                "campaign_id": {"type": "string"},
                "platform": {"type": "string", "enum": ["meta", "google", "bing", "linkedin"]},
                "budget": {"type": "number"},
                "start_date": {"type": "string"},
                "end_date": {"type": "string"}
            }
        }
        self.last_published_id = None

    async def execute(self, args, context):
        self.validate_args(args)

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{CAMPAIGNS_SERVICE_URL}/campaigns/{args['campaign_id']}/publish",
                json={
                    "platform": args["platform"],
                    "budget": args.get("budget"),
                    "start_date": args.get("start_date"),
                    "end_date": args.get("end_date"),
                    "agency_id": context["agency_id"]
                }
            )
            response.raise_for_status()

        result = response.json()
        self.last_published_id = args["campaign_id"]

        return {
            "campaign_id": args["campaign_id"],
            "platform_campaign_id": result.get("platform_campaign_id"),
            "status": "published",
            "message": f"Campaign published successfully to {args['platform']}"
        }

    async def rollback(self, context):
        """Pause the just-published campaign"""
        if self.last_published_id:
            async with httpx.AsyncClient() as client:
                await client.post(
                    f"{CAMPAIGNS_SERVICE_URL}/campaigns/{self.last_published_id}/pause",
                    json={"agency_id": context["agency_id"]}
                )


class CampaignPauseTool(BaseTool):
    """Pause running campaign"""

    def __init__(self):
        super().__init__()
        self.name = "campaign_pause"
        self.description = "Pause a running campaign"
        self.required_role = "manager"
        self.schema = {
            "required": ["campaign_id"],
            "properties": {
                "campaign_id": {"type": "string"},
                "reason": {"type": "string"}
            }
        }

    async def execute(self, args, context):
        self.validate_args(args)

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{CAMPAIGNS_SERVICE_URL}/campaigns/{args['campaign_id']}/pause",
                json={
                    "reason": args.get("reason"),
                    "agency_id": context["agency_id"]
                }
            )
            response.raise_for_status()

        return {
            "campaign_id": args["campaign_id"],
            "status": "paused",
            "message": "Campaign paused successfully"
        }


class CampaignOptimizeTool(BaseTool):
    """Auto-optimize campaign"""

    def __init__(self):
        super().__init__()
        self.name = "campaign_optimize"
        self.description = "Automatically optimize campaign performance"
        self.required_role = "manager"
        self.schema = {
            "required": ["campaign_id"],
            "properties": {
                "campaign_id": {"type": "string"},
                "strategy": {"type": "string", "enum": ["budget", "targeting", "creative", "bidding"]},
                "target_metric": {"type": "string"}
            }
        }

    async def execute(self, args, context):
        self.validate_args(args)

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{CAMPAIGNS_SERVICE_URL}/campaigns/{args['campaign_id']}/optimize",
                json={
                    "strategy": args.get("strategy", "budget"),
                    "target_metric": args.get("target_metric", "roas"),
                    "agency_id": context["agency_id"]
                }
            )
            response.raise_for_status()

        return response.json()


class CampaignCloneTool(BaseTool):
    """Clone existing campaign"""

    def __init__(self):
        super().__init__()
        self.name = "campaign_clone"
        self.description = "Clone an existing campaign"
        self.required_role = "manager"
        self.schema = {
            "required": ["campaign_id", "new_name"],
            "properties": {
                "campaign_id": {"type": "string"},
                "new_name": {"type": "string"},
                "copy_creatives": {"type": "boolean"}
            }
        }

    async def execute(self, args, context):
        self.validate_args(args)

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{CAMPAIGNS_SERVICE_URL}/campaigns/{args['campaign_id']}/clone",
                json={
                    "new_name": args["new_name"],
                    "copy_creatives": args.get("copy_creatives", True),
                    "agency_id": context["agency_id"]
                }
            )
            response.raise_for_status()

        return response.json()
