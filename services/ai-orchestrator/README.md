# AI Orchestrator Service

FastAPI service for AI-powered ad copy generation and optimization.

## Responsibilities

- LLM adapter management (OpenAI, Claude, Gemini, Local LLMs)
- Ad copy generation
- Creative variant generation
- Copy optimization and rewriting
- Tone and style adjustments
- A/B test variant creation

## Architecture

- Adapter pattern for multiple LLM providers
- Queue-based task processing for heavy operations
- Caching for frequently used prompts
- Fallback mechanism for provider failures

## Environment Variables

- `PORT` - Server port (default: 8000)
- `OPENAI_API_KEY` - OpenAI API key
- `CLAUDE_API_KEY` - Anthropic Claude API key
- `GEMINI_API_KEY` - Google Gemini API key
- `LOCAL_LLM_URL` - Local LLM runtime endpoint (default: http://localhost:8081)
- `REDIS_URL` - Redis connection string

## Development

### Setup

```bash
pip install -r requirements.txt
```

### Run AI Orchestrator

```bash
uvicorn src.main:app --reload --port 8000
```

### Run Mock Local LLM (for testing)

```bash
python mock-llm-server.py
```

This starts a mock LLM server on port 8081 that simulates local LLM responses.

## API Endpoints

### Generate Content

```bash
POST /ai/generate
```

Request body:
```json
{
  "prompt": "Write a compelling ad headline for a coffee shop",
  "provider": "local",
  "num_variants": 3,
  "temperature": 0.7,
  "max_tokens": 100
}
```

Response:
```json
{
  "provider": "local",
  "variants": [
    "Generated ad copy variant 1...",
    "Generated ad copy variant 2...",
    "Generated ad copy variant 3..."
  ]
}
```

### List Available Providers

```bash
GET /ai/providers
```

Response:
```json
{
  "providers": [
    {
      "name": "local",
      "description": "Local LLM runtime",
      "available": true
    },
    {
      "name": "openai",
      "description": "OpenAI GPT models",
      "available": true
    }
  ]
}
```

## Docker

```bash
docker build -t ai-orchestrator .
docker run -p 8000:8000 ai-orchestrator
```

## Supported Providers

### Implemented
- ✅ Local LLM (via HTTP API)
- ✅ OpenAI (GPT-4, GPT-3.5)

### Coming Soon
- ⏳ Anthropic Claude
- ⏳ Google Gemini

## Testing

Example curl command:

```bash
curl -X POST http://localhost:8000/ai/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Write a Facebook ad for a fitness app",
    "provider": "local",
    "num_variants": 2
  }'
```

## Integration with Campaign Service

The AI Orchestrator will be called by the Campaigns Service to:
1. Generate initial ad copy
2. Create A/B test variants
3. Optimize underperforming ads
4. Generate creative suggestions
