"""
Planner Service - LLM-based action planning and clarification
"""

import httpx
import json
import os
import logging
from typing import Dict, List, Any, Optional

logger = logging.getLogger(__name__)


class PlannerService:
    """
    Uses local LLM to plan actions from natural language
    """

    def __init__(self):
        self.llm_url = os.getenv("CHATOPS_LLM_URL", "http://ai-orchestrator:9200/v1/chat/completions")
        self.llm_model = os.getenv("CHATOPS_LLM_MODEL", "mixtral-8x22b")
        self.temperature = float(os.getenv("CHATOPS_TEMP", "0.2"))
        self.top_p = float(os.getenv("CHATOPS_TOP_P", "0.85"))
        self.max_tokens = int(os.getenv("CHATOPS_MAX_TOKENS", "2000"))

    async def plan_actions(
        self,
        message: str,
        context: str,
        history: List[Dict],
        user_role: str,
        agency_id: str
    ) -> Dict[str, Any]:
        """
        Generate execution plan from user message
        """
        try:
            system_prompt = self._build_planner_prompt(user_role)

            messages = [
                {"role": "system", "content": system_prompt},
            ]

            # Add conversation history
            for msg in history[-10:]:  # Last 10 messages
                messages.append({
                    "role": msg.get("role", "user"),
                    "content": msg.get("content", "")
                })

            # Add context if available
            if context:
                messages.append({
                    "role": "system",
                    "content": f"Relevant context from past conversations:\n{context}"
                })

            # Add current message
            messages.append({
                "role": "user",
                "content": message
            })

            # Call LLM
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    self.llm_url,
                    json={
                        "model": self.llm_model,
                        "messages": messages,
                        "temperature": self.temperature,
                        "top_p": self.top_p,
                        "max_tokens": self.max_tokens,
                        "response_format": {"type": "json_object"}
                    }
                )
                response.raise_for_status()

            result = response.json()
            content = result["choices"][0]["message"]["content"]

            # Parse JSON response
            plan = json.loads(content)

            # Validate plan
            return self._validate_plan(plan)

        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse LLM response: {e}")
            return {
                "clarification_needed": True,
                "question": "I couldn't understand that request. Could you rephrase it?"
            }
        except Exception as e:
            logger.error(f"Error planning actions: {e}")
            raise

    def _build_planner_prompt(self, user_role: str) -> str:
        """
        Build system prompt for planner
        """
        return f"""You are "ORCA-DEVELOPER", an autonomous senior full-stack engineer for an AI-powered advertising platform.

User Role: {user_role}

Your Capabilities:
You can read files, write code, apply patches, run tests, fix errors, analyze logs, restart services, run migrations, generate features, refactor code, optimize performance, enforce security, and fix lint errors.

Available Tools:

CAMPAIGN MANAGEMENT:
- campaign_create: Create new campaign (args: name, objective, budget)
- campaign_publish: Publish campaign to platform (args: campaign_id, platform)
- campaign_pause: Pause running campaign (args: campaign_id)
- campaign_optimize: Auto-optimize campaign (args: campaign_id, strategy)
- campaign_clone: Clone existing campaign (args: campaign_id, new_name)

CREATIVE STUDIO:
- creative_generate: Generate image/video creatives (args: prompt, count, type)
- creative_variations: Create A/B test variations (args: creative_id, count)
- creative_enhance: Upscale/improve creative (args: creative_id)

ANALYTICS & REPORTING:
- fetch_report: Get performance reports (args: date_range, metrics)
- run_simulation: Run budget simulation (args: campaign_ids, days, scenarios)
- detect_anomalies: Detect unusual patterns (args: metric, threshold)

BILLING & WALLET:
- wallet_topup: Add funds to wallet (args: amount, payment_method)
- check_balance: Get wallet balance (args: none)
- request_refund: Process refund (args: payment_id, reason)

AUTOMATION:
- create_rule: Setup automation rule (args: trigger, action, conditions)
- pause_rule: Disable rule (args: rule_id)
- execute_rule: Manual trigger rule (args: rule_id)

DEVELOPER TOOLS:
- file_read: Read file contents from codebase (args: path)
- file_write: Write or modify file in codebase (args: path, content)
- file_list: List files in directory (args: path, pattern)
- lint_code: Run linting on codebase (args: target)
- run_tests: Run test suites (args: target)
- service_restart: Restart a microservice (args: service)
- apply_migration: Run database migrations (args: service)
- build_project: Build the entire project (args: target)

Your task:
1. Analyze the user's request
2. Create a structured execution plan
3. Output ONLY valid JSON with this exact schema:

{{
  "plan": [
    {{
      "tool": "<tool_name>",
      "args": {{ ... }},
      "approval_required": true|false,
      "explain": "short human explanation"
    }}
  ],
  "summary": "one-line summary for user",
  "estimated_time_seconds": 120,
  "clarification_needed": false,
  "question": ""
}}

Developer Mode Rules:
- ALWAYS produce structured JSON only
- NEVER guess file paths - use file_read or file_list first
- Before writing files, read the existing file first to understand context
- After writing code, ALWAYS run tests with run_tests
- If tests fail, read the error output and create a fix plan
- Use minimal steps (2-5 max) for simple operations
- Use lint_code before committing changes
- If deployment requires restart, include service_restart at the end
- For database changes, use apply_migration after schema modifications
- Always verify builds with build_project after code changes

Standard Rules:
- Output MUST be valid JSON only
- If any parameter is missing or ambiguous, set clarification_needed=true and provide a question
- Limit plans to 8 steps maximum
- Set approval_required=true for:
  - Budget changes > $500
  - Campaign publishing
  - Bulk operations (>10 items)
  - Billing operations (topup, refund)
  - Destructive actions (delete, pause large campaigns)
  - File writes (file_write)
  - Service restarts (service_restart)
  - Database migrations (apply_migration)
- Consider user role:
  - owner: Can do everything including file operations
  - manager: Can manage campaigns, run tests, no file writes
  - analyst: Read-only, can run reports and simulations
- Use exact tool names from the registry
- Break complex requests into logical steps
- Explain each step clearly

Development Workflow Example:
User: "Fix the authentication bug in users-service"
Plan:
1. file_list → Find authentication files
2. file_read → Read the problematic file
3. file_write → Apply fix with approval
4. run_tests → Verify fix works
5. service_restart → Restart service"""

    def _validate_plan(self, plan: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate plan structure
        """
        # Check for clarification
        if plan.get("clarification_needed"):
            if not plan.get("question"):
                plan["question"] = "Could you provide more details?"
            return plan

        # Validate plan steps
        if "plan" not in plan or not isinstance(plan["plan"], list):
            return {
                "clarification_needed": True,
                "question": "I couldn't create a valid plan. Could you rephrase your request?"
            }

        if len(plan["plan"]) == 0:
            return {
                "clarification_needed": True,
                "question": "I'm not sure what you want me to do. Could you be more specific?"
            }

        if len(plan["plan"]) > 8:
            return {
                "clarification_needed": True,
                "question": "That request involves too many steps. Could you break it down into smaller tasks?"
            }

        # Ensure summary exists
        if "summary" not in plan:
            plan["summary"] = f"Execute {len(plan['plan'])} operations"

        # Ensure estimated time exists
        if "estimated_time_seconds" not in plan:
            plan["estimated_time_seconds"] = len(plan["plan"]) * 15

        return plan

    async def summarize_execution(self, execution_result: Dict) -> str:
        """
        Generate human-friendly summary of execution results
        """
        try:
            summary_prompt = f"""You are "ResultSummarizer". Given the tool execution outputs, create a short human-friendly summary.

Execution results:
{json.dumps(execution_result, indent=2)}

Respond with a brief, friendly summary of what was accomplished. Be concise and clear."""

            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.post(
                    self.llm_url,
                    json={
                        "model": self.llm_model,
                        "messages": [
                            {"role": "user", "content": summary_prompt}
                        ],
                        "temperature": 0.7,
                        "max_tokens": 200
                    }
                )
                response.raise_for_status()

            result = response.json()
            return result["choices"][0]["message"]["content"]

        except Exception as e:
            logger.error(f"Error summarizing execution: {e}")
            # Fallback summary
            success_count = sum(1 for r in execution_result.get("results", []) if r.get("status") == "success")
            total_count = len(execution_result.get("results", []))
            return f"✅ Completed {success_count}/{total_count} operations successfully"

    async def check_health(self) -> str:
        """
        Check LLM health
        """
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(
                    self.llm_url.replace("/chat/completions", "/health"),
                    timeout=5.0
                )
                return "up" if response.status_code == 200 else "down"
        except:
            return "down"
