"""Analytics & Reporting Tools"""
import httpx
import os
from .base_tool import BaseTool

REPORTING_SERVICE_URL = os.getenv("REPORTING_SERVICE_URL", "http://reporting-service:3006")

class FetchReportTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "fetch_report"
        self.description = "Get performance reports"
        self.required_role = "analyst"
        self.schema = {"required": ["date_range"], "properties": {"date_range": {"type": "string"}, "metrics": {"type": "array"}}}

    async def execute(self, args, context):
        self.validate_args(args)
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{REPORTING_SERVICE_URL}/reports/generate", json={**args, "agency_id": context["agency_id"]})
            response.raise_for_status()
        return response.json()

class RunSimulationTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "run_simulation"
        self.description = "Run budget simulation"
        self.required_role = "analyst"
        self.schema = {"required": ["campaign_ids", "days"]}

    async def execute(self, args, context):
        self.validate_args(args)
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{REPORTING_SERVICE_URL}/simulations/run", json={**args, "agency_id": context["agency_id"]})
            response.raise_for_status()
        return response.json()

class DetectAnomaliesTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "detect_anomalies"
        self.description = "Detect unusual patterns"
        self.required_role = "analyst"
        self.schema = {"required": ["metric"]}

    async def execute(self, args, context):
        self.validate_args(args)
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{REPORTING_SERVICE_URL}/anomalies/detect", json={**args, "agency_id": context["agency_id"]})
            response.raise_for_status()
        return response.json()
