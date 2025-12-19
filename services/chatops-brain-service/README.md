# ChatOps Brain Service 2.0

**Local LLM-Powered Autonomous Operator**

## Overview

ChatOps 2.0 is an autonomous AI agent that can execute complex platform operations through natural conversation. It uses local LLM (Mixtral 8x22B or text-generation-webui) for reasoning and planning, with no cloud AI dependency.

## Capabilities

- **Natural Conversation** - Chat interface with context awareness
- **Multi-Step Planning** - Break complex requests into actionable steps
- **Safe Execution** - Approval flows for destructive operations
- **Tool Composition** - Chain multiple API calls automatically
- **Memory & Context** - Vector-based retrieval of past conversations
- **Role-Based Access** - Enforces permissions per user role
- **Audit Trail** - Complete logging of all actions

## Architecture

```
User Input (WebSocket/REST)
    ↓
ChatOps Controller
    ↓
Planner Service (Local LLM)
    ↓
Executor Service (Tool Registry)
    ↓
Tool Adapters (Campaigns, Billing, Creative, etc.)
    ↓
Platform APIs
```

## Tools Available

### Campaign Management
- `campaign_create` - Create new campaign
- `campaign_publish` - Publish campaign to platform
- `campaign_pause` - Pause running campaign
- `campaign_clone` - Duplicate existing campaign
- `campaign_optimize` - Auto-optimize based on metrics

### Creative Studio
- `creative_generate` - Generate image/video creatives
- `creative_variations` - Create A/B test variations
- `creative_enhance` - Upscale/improve existing creative

### Reporting & Analytics
- `fetch_report` - Get performance reports
- `run_simulation` - Budget simulation forecasts
- `detect_anomalies` - Identify unusual patterns

### Billing & Wallet
- `wallet_topup` - Add funds to wallet
- `check_balance` - Get current balance
- `request_refund` - Process refund

### Automation
- `create_rule` - Set up automation rule
- `pause_rule` - Temporarily disable rule
- `execute_rule` - Manually trigger rule

## API Endpoints

### POST /chatops/v1/message
Send a message and get AI response

**Request:**
```json
{
  "conversation_id": "uuid",
  "message": "Optimize all campaigns with ROAS > 2.5",
  "agency_id": "uuid",
  "user_id": "uuid"
}
```

**Response:**
```json
{
  "message_id": "uuid",
  "response": "I've planned 3 steps...",
  "plan": {
    "steps": [...],
    "approval_required": true,
    "estimated_time": 120
  }
}
```

### POST /chatops/v1/approve
Approve a planned command

**Request:**
```json
{
  "command_id": "uuid",
  "approved": true
}
```

### GET /chatops/v1/history/:conversation_id
Get conversation history

## Configuration

```bash
# Local LLM
CHATOPS_LLM_URL=http://ai-orchestrator:9200/v1/chat/completions
CHATOPS_LLM_MODEL=mixtral-8x22b
CHATOPS_TEMP=0.2
CHATOPS_TOP_P=0.85
CHATOPS_MAX_TOKENS=2000

# Embeddings & Vector DB
EMBEDDINGS_URL=http://embeddings-service:8190/embed
VECTOR_DB_URL=http://qdrant:6333

# Rate Limiting
CHATOPS_RATE_LIMIT_PER_USER=100
CHATOPS_RATE_LIMIT_WINDOW_MS=60000

# Security
CHATOPS_HMAC_SECRET=your-secret-key
CHATOPS_APPROVAL_TIMEOUT_MS=300000
```

## Prompt Templates

### Planning Prompt
```
You are "OrcaPlanner", a deterministic planning agent.
Input: user instruction + context
Output: JSON with steps, tools, and approval flags
Rules:
- Only valid JSON output
- Ask clarifying questions if parameters missing
- Set approval_required=true for destructive actions
- Limit plans to 8 steps
```

### Execution Summary Prompt
```
You are "ResultSummarizer"
Input: tool execution results
Output: Human-friendly summary + audit note
```

## Security

### RBAC
- **Owner** - Full access including destructive operations
- **Manager** - Campaign management, no billing changes
- **Analyst** - Read-only access, reports and simulations

### Approvals
- Budget changes > $500 require approval
- Campaign publishing requires approval
- Bulk operations require approval
- Refunds require owner approval

### Audit Trail
Every action logged with:
- User ID and IP address
- Timestamp and action type
- HMAC signature for tamper-proofing
- Complete parameter and result logs

## Testing

```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# End-to-end tests
npm run test:e2e
```

## Example Interactions

### Example 1: Optimize Campaigns
**User:** "Optimize underperforming campaigns: increase budget where ROAS > 2.5, pause if CPC > $4"

**ChatOps:**
1. Fetching campaigns with ROAS > 2.5... Found 3 campaigns
2. Planning budget increases (10-20% per campaign)
3. Found 2 campaigns with CPC > $4
4. This requires approval (affects $1,200 budget)

[Approval Required Button]

### Example 2: Generate Creatives
**User:** "Create 5 image variations for campaign ABC in English and Spanish"

**ChatOps:**
1. Generating 5 creative variations...
2. Translating to Spanish...
3. Created 10 total creatives
4. Estimated cost: $0.20

[View Creatives Button]

### Example 3: Budget Simulation
**User:** "Run a 30-day simulation for top 3 campaigns"

**ChatOps:**
1. Identifying top 3 campaigns by ROI...
2. Running Monte Carlo simulation...
3. Results: Projected spend $4,500, Revenue $13,200

[View Full Report Button]

## Deployment

```bash
# Development
npm run dev

# Production
npm run build
npm start

# Docker
docker build -t chatops-brain-service .
docker run -p 3009:3009 chatops-brain-service
```

## Monitoring

Metrics exposed at `/metrics`:
- `chatops_messages_total` - Total messages processed
- `chatops_commands_executed` - Commands executed
- `chatops_approval_time_seconds` - Time to approval
- `chatops_execution_duration_seconds` - Execution time
- `chatops_llm_latency_seconds` - LLM response time
- `chatops_tool_failures_total` - Tool execution failures

## Error Handling

- **LLM Timeout** - Retry with increased timeout
- **Tool Failure** - Rollback and notify user
- **Invalid Plan** - Ask user to rephrase
- **Permission Denied** - Inform user of required role
- **Rate Limited** - Queue request or inform user

## Future Enhancements

- Multi-turn clarification dialogs
- Voice interface integration
- Slack/Discord adapters
- Custom tool registration
- Approval workflows via Slack
- Historical pattern learning
- Predictive suggestions
