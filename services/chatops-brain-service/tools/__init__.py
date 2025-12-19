"""
Tool Registry - All available ChatOps tools
"""

from .campaign_tools import (
    CampaignCreateTool,
    CampaignPublishTool,
    CampaignPauseTool,
    CampaignOptimizeTool,
    CampaignCloneTool
)
from .creative_tools import (
    CreativeGenerateTool,
    CreativeVariationsTool,
    CreativeEnhanceTool
)
from .analytics_tools import (
    FetchReportTool,
    RunSimulationTool,
    DetectAnomaliesTool
)
from .billing_tools import (
    WalletTopupTool,
    CheckBalanceTool,
    RequestRefundTool
)
from .automation_tools import (
    CreateRuleTool,
    PauseRuleTool,
    ExecuteRuleTool
)
from .developer_tools import (
    FileReadTool,
    FileWriteTool,
    FileListTool,
    LintCodeTool,
    RunTestsTool,
    ServiceRestartTool,
    ApplyMigrationTool,
    BuildProjectTool
)

# Global tool registry
TOOL_REGISTRY = {
    # Campaign tools
    "campaign_create": CampaignCreateTool(),
    "campaign_publish": CampaignPublishTool(),
    "campaign_pause": CampaignPauseTool(),
    "campaign_optimize": CampaignOptimizeTool(),
    "campaign_clone": CampaignCloneTool(),

    # Creative tools
    "creative_generate": CreativeGenerateTool(),
    "creative_variations": CreativeVariationsTool(),
    "creative_enhance": CreativeEnhanceTool(),

    # Analytics tools
    "fetch_report": FetchReportTool(),
    "run_simulation": RunSimulationTool(),
    "detect_anomalies": DetectAnomaliesTool(),

    # Billing tools
    "wallet_topup": WalletTopupTool(),
    "check_balance": CheckBalanceTool(),
    "request_refund": RequestRefundTool(),

    # Automation tools
    "create_rule": CreateRuleTool(),
    "pause_rule": PauseRuleTool(),
    "execute_rule": ExecuteRuleTool(),

    # Developer tools
    "file_read": FileReadTool(),
    "file_write": FileWriteTool(),
    "file_list": FileListTool(),
    "lint_code": LintCodeTool(),
    "run_tests": RunTestsTool(),
    "service_restart": ServiceRestartTool(),
    "apply_migration": ApplyMigrationTool(),
    "build_project": BuildProjectTool()
}
