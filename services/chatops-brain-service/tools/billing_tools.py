"""Billing & Wallet Tools"""
import httpx
import os
from .base_tool import BaseTool

BILLING_SERVICE_URL = os.getenv("BILLING_SERVICE_URL", "http://billing-service:3004")

class WalletTopupTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "wallet_topup"
        self.description = "Add funds to wallet"
        self.required_role = "owner"
        self.schema = {"required": ["amount"], "properties": {"amount": {"type": "number"}, "payment_method": {"type": "string"}}}

    async def execute(self, args, context):
        self.validate_args(args)
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{BILLING_SERVICE_URL}/wallet/topup", json={**args, "agency_id": context["agency_id"], "user_id": context["user_id"]})
            response.raise_for_status()
        return response.json()

class CheckBalanceTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "check_balance"
        self.description = "Get wallet balance"
        self.required_role = "analyst"
        self.schema = {"required": []}

    async def execute(self, args, context):
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{BILLING_SERVICE_URL}/wallet/{context['agency_id']}/balance")
            response.raise_for_status()
        return response.json()

class RequestRefundTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "request_refund"
        self.description = "Process refund"
        self.required_role = "owner"
        self.schema = {"required": ["payment_id", "reason"]}

    async def execute(self, args, context):
        self.validate_args(args)
        async with httpx.AsyncClient() as client:
            response = await client.post(f"{BILLING_SERVICE_URL}/refunds", json={**args, "agency_id": context["agency_id"]})
            response.raise_for_status()
        return response.json()
