"""
ChatOps Brain Service - Local LLM Autonomous Operator
FastAPI service for executing platform operations via natural language
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import os
import logging
from datetime import datetime

from planner import PlannerService
from executor import ExecutorService
from memory import MemoryService
from tools import TOOL_REGISTRY
from auth import verify_token, get_current_user

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="ChatOps Brain Service",
    description="Local LLM-powered autonomous operator",
    version="3.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

planner = PlannerService()
executor = ExecutorService()
memory = MemoryService()


class MessageRequest(BaseModel):
    conversation_id: Optional[str] = None
    agency_id: str
    user_id: str
    message: str
    metadata: Optional[Dict[str, Any]] = {}


class ApprovalRequest(BaseModel):
    command_id: str
    approved: bool
    user_id: str


class MessageResponse(BaseModel):
    conversation_id: str
    message_id: str
    response: str
    type: str
    plan: Optional[Dict[str, Any]] = None
    command_id: Optional[str] = None


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "chatops-brain",
        "version": "3.0.0",
        "components": {
            "llm": await planner.check_health(),
            "embeddings": await memory.check_health(),
            "tools": len(TOOL_REGISTRY)
        }
    }


@app.post("/chatops/v1/message", response_model=MessageResponse)
async def handle_message(
    request: MessageRequest,
    current_user: Dict = Depends(get_current_user)
):
    """
    Process user message and return response or planned actions
    """
    try:
        logger.info(f"Processing message from user {request.user_id}")

        # Store message in memory
        await memory.store_message(
            agency_id=request.agency_id,
            user_id=request.user_id,
            content=request.message,
            role="user"
        )

        # Retrieve relevant context
        context = await memory.retrieve_context(
            agency_id=request.agency_id,
            query=request.message,
            limit=5
        )

        # Get conversation history
        history = await memory.get_conversation_history(
            conversation_id=request.conversation_id,
            limit=10
        ) if request.conversation_id else []

        # Plan actions using LLM
        plan_result = await planner.plan_actions(
            message=request.message,
            context=context,
            history=history,
            user_role=current_user.get("role", "analyst"),
            agency_id=request.agency_id
        )

        # Check if clarification is needed
        if plan_result.get("clarification_needed"):
            response_text = plan_result["question"]

            # Store assistant response
            await memory.store_message(
                agency_id=request.agency_id,
                user_id="system",
                content=response_text,
                role="assistant"
            )

            return MessageResponse(
                conversation_id=request.conversation_id or "",
                message_id="",
                response=response_text,
                type="clarification"
            )

        # Check if approval is required
        approval_required = any(
            step.get("approval_required", False)
            for step in plan_result.get("plan", [])
        )

        if approval_required:
            # Store command for approval
            command_id = await executor.store_command(
                agency_id=request.agency_id,
                user_id=request.user_id,
                plan=plan_result,
                conversation_id=request.conversation_id
            )

            response_text = f"I've planned the following actions:\n\n{plan_result['summary']}\n\nThis requires your approval to proceed."

            await memory.store_message(
                agency_id=request.agency_id,
                user_id="system",
                content=response_text,
                role="assistant"
            )

            return MessageResponse(
                conversation_id=request.conversation_id or "",
                message_id="",
                response=response_text,
                type="approval_required",
                plan=plan_result,
                command_id=command_id
            )

        # Auto-execute if no approval needed
        execution_result = await executor.execute_plan(
            plan=plan_result["plan"],
            agency_id=request.agency_id,
            user_id=request.user_id,
            user_role=current_user.get("role")
        )

        # Generate summary
        summary = await planner.summarize_execution(execution_result)

        await memory.store_message(
            agency_id=request.agency_id,
            user_id="system",
            content=summary,
            role="assistant"
        )

        return MessageResponse(
            conversation_id=request.conversation_id or "",
            message_id="",
            response=summary,
            type="executed",
            plan=plan_result
        )

    except Exception as e:
        logger.error(f"Error processing message: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chatops/v1/approve")
async def approve_command(
    request: ApprovalRequest,
    current_user: Dict = Depends(get_current_user)
):
    """
    Approve or reject a planned command
    """
    try:
        if not request.approved:
            await executor.cancel_command(request.command_id)
            return {"status": "cancelled", "message": "Command cancelled"}

        # Execute approved command
        command = await executor.get_command(request.command_id)

        if not command:
            raise HTTPException(status_code=404, detail="Command not found")

        # Update approval status
        await executor.approve_command(
            command_id=request.command_id,
            approved_by=request.user_id
        )

        # Execute
        execution_result = await executor.execute_plan(
            plan=command["plan"]["plan"],
            agency_id=command["agency_id"],
            user_id=command["user_id"],
            user_role=current_user.get("role"),
            command_id=request.command_id
        )

        # Generate summary
        summary = await planner.summarize_execution(execution_result)

        return {
            "status": "executed",
            "message": summary,
            "results": execution_result
        }

    except Exception as e:
        logger.error(f"Error approving command: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/chatops/v1/history/{conversation_id}")
async def get_history(
    conversation_id: str,
    current_user: Dict = Depends(get_current_user)
):
    """
    Get conversation history
    """
    try:
        history = await memory.get_conversation_history(
            conversation_id=conversation_id,
            limit=50
        )
        return {"messages": history}
    except Exception as e:
        logger.error(f"Error getting history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/chatops/v1/commands/{agency_id}")
async def get_commands(
    agency_id: str,
    status: Optional[str] = None,
    current_user: Dict = Depends(get_current_user)
):
    """
    Get commands for agency
    """
    try:
        commands = await executor.get_agency_commands(
            agency_id=agency_id,
            status=status
        )
        return {"commands": commands}
    except Exception as e:
        logger.error(f"Error getting commands: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/chatops/v1/tools")
async def list_tools():
    """
    List available tools
    """
    return {
        "tools": [
            {
                "name": tool.name,
                "description": tool.description,
                "required_role": tool.required_role,
                "schema": tool.schema
            }
            for tool in TOOL_REGISTRY.values()
        ]
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=int(os.getenv("PORT", 3009)),
        log_level="info"
    )
