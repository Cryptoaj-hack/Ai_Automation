"""
Base Tool - Abstract base class for all ChatOps tools
"""

from abc import ABC, abstractmethod
from typing import Dict, Any, Optional


class BaseTool(ABC):
    """
    Abstract base class for ChatOps tools
    """

    def __init__(self):
        self.name: str = ""
        self.description: str = ""
        self.required_role: str = "analyst"  # owner, manager, analyst
        self.schema: Dict[str, Any] = {}

    @abstractmethod
    async def execute(self, args: Dict[str, Any], context: Dict[str, Any]) -> Any:
        """
        Execute the tool with given arguments and context

        Args:
            args: Tool-specific arguments
            context: Execution context (agency_id, user_id, user_role)

        Returns:
            Tool execution result
        """
        pass

    async def rollback(self, context: Dict[str, Any]) -> None:
        """
        Rollback the tool's last execution (optional)

        Args:
            context: Execution context
        """
        pass

    def validate_args(self, args: Dict[str, Any]) -> bool:
        """
        Validate tool arguments against schema

        Args:
            args: Arguments to validate

        Returns:
            True if valid, raises ValueError if invalid
        """
        required_args = self.schema.get("required", [])

        for arg in required_args:
            if arg not in args:
                raise ValueError(f"Missing required argument: {arg}")

        return True
