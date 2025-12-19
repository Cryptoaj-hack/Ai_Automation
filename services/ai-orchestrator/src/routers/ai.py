from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from ..adapters.unified import AIOrchestrator
from ..adapters.openai_adapter import OpenAIProvider
from ..adapters.claude_adapter import ClaudeProvider
from ..adapters.gemini_adapter import GeminiProvider
from ..adapters.writesonic_adapter import WritesonicProvider
from ..adapters.huggingface_adapter import HuggingFaceProvider
from ..adapters.local_llm_adapter import LocalLLMProvider

router = APIRouter()

orchestrator = AIOrchestrator()

orchestrator.register_provider(LocalLLMProvider(enabled=True, priority=110))
orchestrator.register_provider(OpenAIProvider(enabled=True, priority=100))
orchestrator.register_provider(ClaudeProvider(enabled=True, priority=90))
orchestrator.register_provider(GeminiProvider(enabled=True, priority=80))
orchestrator.register_provider(WritesonicProvider(enabled=True, priority=70))
orchestrator.register_provider(HuggingFaceProvider(enabled=True, priority=60))

class GenerateRequest(BaseModel):
    prompt: str
    provider: Optional[str] = None
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = 500
    model: Optional[str] = None

class GenerateCopyRequest(BaseModel):
    product_name: str
    target_audience: str
    tone: Optional[str] = "professional"
    platform: Optional[str] = "meta"
    provider: Optional[str] = None

class GenerateHeadlineRequest(BaseModel):
    product_name: str
    key_benefit: str
    tone: Optional[str] = "professional"
    count: Optional[int] = 5
    provider: Optional[str] = None

class RewriteCopyRequest(BaseModel):
    original_text: str
    tone: Optional[str] = "professional"
    instruction: Optional[str] = None
    provider: Optional[str] = None

class GenerateVariantsRequest(BaseModel):
    base_text: str
    count: Optional[int] = 5
    style: Optional[str] = "varied"
    provider: Optional[str] = None

class OptimizeCampaignRequest(BaseModel):
    campaign_data: Dict[str, Any]
    metrics: Dict[str, Any]
    provider: Optional[str] = None

@router.post("/generate")
async def generate(request: GenerateRequest):
    try:
        result = await orchestrator.generate(
            request.prompt,
            provider_name=request.provider,
            temperature=request.temperature,
            max_tokens=request.max_tokens,
            model=request.model
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-copy")
async def generate_copy(request: GenerateCopyRequest):
    prompt = f"""Create compelling ad copy for {request.product_name}.
Target Audience: {request.target_audience}
Tone: {request.tone}
Platform: {request.platform}

Generate:
1. Headline (max 40 characters)
2. Primary Text (max 125 characters)
3. Call-to-Action (max 20 characters)
4. Description (max 90 characters)

Format as JSON with keys: headline, primary_text, cta, description"""

    try:
        result = await orchestrator.generate(
            prompt,
            provider_name=request.provider,
            temperature=0.8,
            max_tokens=300
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-headline")
async def generate_headline(request: GenerateHeadlineRequest):
    prompt = f"""Generate {request.count} attention-grabbing headlines for:
Product: {request.product_name}
Key Benefit: {request.key_benefit}
Tone: {request.tone}

Requirements:
- Max 40 characters each
- Compelling and clear
- Include the key benefit
- Varied approaches

Return as a JSON array with key "headlines"."""

    try:
        result = await orchestrator.generate(
            prompt,
            provider_name=request.provider,
            temperature=0.9,
            max_tokens=400
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/rewrite-copy")
async def rewrite_copy(request: RewriteCopyRequest):
    instruction = request.instruction or f"Rewrite this in a {request.tone} tone"
    prompt = f"""{instruction}:

Original: {request.original_text}

Rewritten version:"""

    try:
        result = await orchestrator.generate(
            prompt,
            provider_name=request.provider,
            temperature=0.7,
            max_tokens=300
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-variants")
async def generate_variants(request: GenerateVariantsRequest):
    prompt = f"""Create {request.count} variations of this text:

Base: {request.base_text}
Style: {request.style}

Requirements:
- Maintain the core message
- Vary length and structure
- Different word choices
- Keep it compelling

Return as JSON array with key "variants"."""

    try:
        result = await orchestrator.generate(
            prompt,
            provider_name=request.provider,
            temperature=0.9,
            max_tokens=600
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/optimize-campaign")
async def optimize_campaign(request: OptimizeCampaignRequest):
    campaign = request.campaign_data
    metrics = request.metrics

    prompt = f"""Analyze this campaign and provide optimization recommendations:

Campaign: {campaign.get('name')}
Budget: ${campaign.get('budget')}
Platform: {campaign.get('platform')}

Current Metrics:
- CTR: {metrics.get('ctr', 0)}%
- CPC: ${metrics.get('cpc', 0)}
- Impressions: {metrics.get('impressions', 0)}
- Conversions: {metrics.get('conversions', 0)}
- ROAS: {metrics.get('roas', 0)}

Provide:
1. Performance assessment
2. Budget recommendations
3. Targeting suggestions
4. Creative improvements
5. Predicted impact

Format as JSON with keys: assessment, budget_recommendation, targeting_suggestions, creative_improvements, predicted_impact."""

    try:
        result = await orchestrator.generate(
            prompt,
            provider_name=request.provider,
            temperature=0.7,
            max_tokens=800
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/local-model/generate")
async def local_model_generate(request: GenerateRequest):
    try:
        result = await orchestrator.generate(
            request.prompt,
            provider_name="LocalLLM",
            temperature=request.temperature,
            max_tokens=request.max_tokens,
            model=request.model
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/providers")
async def get_providers():
    providers = []
    for provider in orchestrator.providers:
        health = await provider.health_check()
        providers.append({
            "name": provider.name,
            "enabled": provider.enabled,
            "priority": provider.priority,
            "healthy": health
        })
    return {"providers": providers}

@router.get("/usage-stats")
async def get_usage_stats():
    return orchestrator.get_usage_stats()

@router.post("/providers/{provider_name}/enable")
async def enable_provider(provider_name: str):
    provider = orchestrator.get_provider(provider_name)
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")
    provider.enabled = True
    return {"success": True, "provider": provider_name, "enabled": True}

@router.post("/providers/{provider_name}/disable")
async def disable_provider(provider_name: str):
    provider = orchestrator.get_provider(provider_name)
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")
    provider.enabled = False
    return {"success": True, "provider": provider_name, "enabled": False}

@router.post("/providers/{provider_name}/health")
async def check_provider_health(provider_name: str):
    provider = orchestrator.get_provider(provider_name)
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")
    health = await provider.health_check()
    return {"provider": provider_name, "healthy": health}
