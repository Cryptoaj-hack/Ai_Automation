"""
Executor Service - Safe tool execution with rollback support
"""

import logging
import uuid
import hmac
import hashlib
import os
from datetime import datetime
from typing import Dict, List, Any, Optional
from supabase import create_client

from tools import TOOL_REGISTRY

logger = logging.getLogger(__name__)


class ExecutorService:
    """
    Executes planned tools safely with permission checks and rollback
    """

    def __init__(self):
        self.supabase = create_client(
            os.getenv("SUPABASE_URL"),
            os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        )
        self.hmac_secret = os.getenv("CHATOPS_HMAC_SECRET", "default-secret-change-me")

    async def execute_plan(
        self,
        plan: List[Dict],
        agency_id: str,
        user_id: str,
        user_role: str,
        command_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Execute list of tool calls
        """
        results = []
        executed_steps = []

        try:
            for step in plan:
                tool_name = step.get("tool")
                tool_args = step.get("args", {})

                logger.info(f"Executing tool: {tool_name}")

                # Get tool from registry
                tool = TOOL_REGISTRY.get(tool_name)

                if not tool:
                    result = {
                        "tool": tool_name,
                        "status": "failed",
                        "error": f"Tool {tool_name} not found"
                    }
                    results.append(result)
                    continue

                # Check permissions
                if not self._check_permission(tool, user_role):
                    result = {
                        "tool": tool_name,
                        "status": "failed",
                        "error": f"Permission denied. Required role: {tool.required_role}"
                    }
                    results.append(result)
                    continue

                # Execute tool
                start_time = datetime.now()

                try:
                    tool_result = await tool.execute(
                        args=tool_args,
                        context={
                            "agency_id": agency_id,
                            "user_id": user_id,
                            "user_role": user_role
                        }
                    )

                    duration_ms = int((datetime.now() - start_time).total_seconds() * 1000)

                    result = {
                        "tool": tool_name,
                        "status": "success",
                        "result": tool_result,
                        "duration_ms": duration_ms
                    }

                    # Log execution if command_id provided
                    if command_id:
                        await self._log_execution(
                            command_id=command_id,
                            tool_name=tool_name,
                            tool_args=tool_args,
                            result=tool_result,
                            status="success",
                            duration_ms=duration_ms
                        )

                    results.append(result)
                    executed_steps.append(tool_name)

                except Exception as e:
                    duration_ms = int((datetime.now() - start_time).total_seconds() * 1000)

                    logger.error(f"Tool {tool_name} failed: {str(e)}")

                    result = {
                        "tool": tool_name,
                        "status": "failed",
                        "error": str(e),
                        "duration_ms": duration_ms
                    }

                    # Log failure
                    if command_id:
                        await self._log_execution(
                            command_id=command_id,
                            tool_name=tool_name,
                            tool_args=tool_args,
                            result=None,
                            status="failed",
                            error_message=str(e),
                            duration_ms=duration_ms
                        )

                    results.append(result)

                    # Rollback previous steps
                    await self._rollback(executed_steps, agency_id, user_id)
                    break

            # Update command status if provided
            if command_id:
                all_success = all(r["status"] == "success" for r in results)
                await self._update_command_status(
                    command_id=command_id,
                    status="completed" if all_success else "failed"
                )

            return {
                "status": "completed" if all(r["status"] == "success" for r in results) else "partial",
                "results": results,
                "executed_count": len([r for r in results if r["status"] == "success"]),
                "failed_count": len([r for r in results if r["status"] == "failed"])
            }

        except Exception as e:
            logger.error(f"Execution failed: {str(e)}")
            await self._rollback(executed_steps, agency_id, user_id)
            raise

    def _check_permission(self, tool: Any, user_role: str) -> bool:
        """
        Check if user role has permission to execute tool
        """
        role_hierarchy = {
            "owner": 3,
            "manager": 2,
            "analyst": 1
        }

        required_level = role_hierarchy.get(tool.required_role, 3)
        user_level = role_hierarchy.get(user_role.lower(), 0)

        return user_level >= required_level

    async def _rollback(
        self,
        executed_steps: List[str],
        agency_id: str,
        user_id: str
    ):
        """
        Rollback executed tools
        """
        logger.warning(f"Rolling back {len(executed_steps)} steps")

        for tool_name in reversed(executed_steps):
            tool = TOOL_REGISTRY.get(tool_name)

            if tool and hasattr(tool, 'rollback'):
                try:
                    await tool.rollback({
                        "agency_id": agency_id,
                        "user_id": user_id
                    })
                    logger.info(f"Rolled back {tool_name}")
                except Exception as e:
                    logger.error(f"Rollback failed for {tool_name}: {str(e)}")

    async def store_command(
        self,
        agency_id: str,
        user_id: str,
        plan: Dict,
        conversation_id: Optional[str] = None
    ) -> str:
        """
        Store command for approval
        """
        command_id = str(uuid.uuid4())

        # Generate HMAC signature
        signature = self._generate_signature({
            "command_id": command_id,
            "agency_id": agency_id,
            "user_id": user_id,
            "plan": plan
        })

        data = {
            "id": command_id,
            "conversation_id": conversation_id,
            "agency_id": agency_id,
            "user_id": user_id,
            "command_type": "chatops_plan",
            "plan": plan,
            "status": "pending",
            "approval_required": True,
            "signature": signature
        }

        self.supabase.table("chatops_commands").insert(data).execute()

        return command_id

    async def get_command(self, command_id: str) -> Optional[Dict]:
        """
        Get command by ID
        """
        result = self.supabase.table("chatops_commands") \
            .select("*") \
            .eq("id", command_id) \
            .single() \
            .execute()

        return result.data if result.data else None

    async def approve_command(self, command_id: str, approved_by: str):
        """
        Mark command as approved
        """
        self.supabase.table("chatops_commands").update({
            "status": "approved",
            "approved_by": approved_by,
            "approved_at": datetime.now().isoformat()
        }).eq("id", command_id).execute()

    async def cancel_command(self, command_id: str):
        """
        Cancel pending command
        """
        self.supabase.table("chatops_commands").update({
            "status": "cancelled"
        }).eq("id", command_id).execute()

    async def _update_command_status(self, command_id: str, status: str):
        """
        Update command status
        """
        self.supabase.table("chatops_commands").update({
            "status": status
        }).eq("id", command_id).execute()

    async def _log_execution(
        self,
        command_id: str,
        tool_name: str,
        tool_args: Dict,
        result: Optional[Any],
        status: str,
        error_message: Optional[str] = None,
        duration_ms: Optional[int] = None
    ):
        """
        Log tool execution
        """
        data = {
            "command_id": command_id,
            "tool_name": tool_name,
            "tool_args": tool_args,
            "result": result,
            "status": status,
            "error_message": error_message,
            "started_at": datetime.now().isoformat(),
            "completed_at": datetime.now().isoformat(),
            "duration_ms": duration_ms
        }

        self.supabase.table("chatops_executions").insert(data).execute()

    async def get_agency_commands(
        self,
        agency_id: str,
        status: Optional[str] = None,
        limit: int = 50
    ) -> List[Dict]:
        """
        Get commands for agency
        """
        query = self.supabase.table("chatops_commands") \
            .select("*") \
            .eq("agency_id", agency_id) \
            .order("created_at", desc=True) \
            .limit(limit)

        if status:
            query = query.eq("status", status)

        result = query.execute()

        return result.data if result.data else []

    def _generate_signature(self, data: Dict) -> str:
        """
        Generate HMAC signature for tamper-proofing
        """
        import json
        payload = json.dumps(data, sort_keys=True)
        signature = hmac.new(
            self.hmac_secret.encode(),
            payload.encode(),
            hashlib.sha256
        ).hexdigest()
        return signature
