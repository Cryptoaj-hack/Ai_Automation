"""
WebSocket Broadcaster - Real-time Dashboard Updates
Broadcasts ChatOps actions to connected dashboard clients
"""

import json
import logging
from typing import Dict, Any
import httpx
import os

logger = logging.getLogger(__name__)

WEB_APP_WS_URL = os.getenv("WEB_APP_WS_URL", "http://web-app:3000/api/ws-broadcast")


async def broadcast_dashboard_update(
    workspace_id: str,
    event_type: str,
    data: Dict[str, Any]
):
    """
    Broadcast update to dashboard via webhook/API

    Event types:
    - campaign_published
    - campaign_paused
    - campaign_optimized
    - budget_updated
    - creative_generated
    - insight_generated
    - automation_triggered
    """

    try:
        message = {
            "workspace_id": workspace_id,
            "event": event_type,
            "data": data,
            "timestamp": data.get("timestamp") or ""
        }

        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.post(
                WEB_APP_WS_URL,
                json=message,
                headers={"Content-Type": "application/json"}
            )

            if response.status_code == 200:
                logger.info(f"Dashboard update broadcasted: {event_type} for workspace {workspace_id}")
            else:
                logger.warning(f"Failed to broadcast update: {response.status_code}")

    except Exception as e:
        logger.error(f"Error broadcasting dashboard update: {e}")


async def notify_campaign_action(
    workspace_id: str,
    campaign_id: str,
    action: str,
    details: Dict[str, Any]
):
    """Notify dashboard of campaign action"""
    await broadcast_dashboard_update(
        workspace_id=workspace_id,
        event_type=f"campaign_{action}",
        data={
            "campaign_id": campaign_id,
            "action": action,
            "details": details,
            "timestamp": details.get("timestamp")
        }
    )


async def notify_insight_generated(
    workspace_id: str,
    insight_type: str,
    insight_data: Dict[str, Any]
):
    """Notify dashboard of new AI insight"""
    await broadcast_dashboard_update(
        workspace_id=workspace_id,
        event_type="insight_generated",
        data={
            "insight_type": insight_type,
            "insight": insight_data,
            "timestamp": insight_data.get("timestamp")
        }
    )


async def notify_optimization_complete(
    workspace_id: str,
    campaign_count: int,
    changes: Dict[str, Any]
):
    """Notify dashboard of completed optimization"""
    await broadcast_dashboard_update(
        workspace_id=workspace_id,
        event_type="optimization_complete",
        data={
            "campaign_count": campaign_count,
            "changes": changes,
            "timestamp": changes.get("timestamp")
        }
    )
