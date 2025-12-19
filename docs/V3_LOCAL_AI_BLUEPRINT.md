# 🚀 Version 3.0 — Local AI Add-ons Integration Blueprint

**Target Version:** 3.0.0
**Base Version:** 2.1.0
**Status:** Planning & Design Phase
**Focus:** Complete Local AI Ecosystem - LLM, Image, Video, Embeddings

---

## 📋 Table of Contents

**PART 1: Core LLM Infrastructure**
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Mixtral 8x22B Integration](#mixtral-8x22b-integration)
4. [AI Provider System v3](#ai-provider-system-v3)

**PART 2: Creative Studio 2.0 - Local Image Generation**
5. [Local Image Generation](#local-image-generation)
6. [Flux.1 & SDXL Integration](#flux1--sdxl-integration)
7. [ComfyUI API Integration](#comfyui-api-integration)

**PART 3: Local Video Generation**
8. [Local Video Generation](#local-video-generation)
9. [Stable Video Diffusion Integration](#stable-video-diffusion-integration)

**PART 4: Local Embeddings & Vector Database**
10. [Local Embeddings Engine](#local-embeddings-engine)
11. [Vector Database Integration](#vector-database-integration)

**PART 5: System Integration & Controls**
12. [Admin Panel Controls](#admin-panel-controls)
13. [AI Feature Migration to Local Mode](#ai-feature-migration-to-local-mode)
14. [Deployment Configurations](#deployment-configurations)

**PART 6: Analysis & Migration**
15. [Cost & Performance Analysis](#cost--performance-analysis)
16. [Migration Guide](#migration-guide)
17. [Monitoring & Observability](#monitoring--observability)

---

## 🎯 Overview

Version 3.0 introduces a **Complete Local AI Ecosystem** that transforms your platform into a fully autonomous, privacy-first, cost-optimized AdTech solution:

### The Vision: Fully Autonomous Local AI Platform

```
┌─────────────────────────────────────────────────────────────────┐
│                    COMPLETE LOCAL AI STACK                      │
├─────────────────────────────────────────────────────────────────┤
│  🧠 Local LLM (Mixtral 8x22B)        → Text Generation         │
│  🎨 Local Image Gen (Flux.1/SDXL)    → Creative Assets         │
│  🎬 Local Video Gen (SVD)             → Video Creatives         │
│  📊 Local Embeddings (BGE/Nomic)      → Semantic Search         │
│  💾 Local Vector DB (Qdrant/Milvus)  → Knowledge Store         │
├─────────────────────────────────────────────────────────────────┤
│  Result: 95% Cost Reduction | Complete Privacy | Offline-Ready │
└─────────────────────────────────────────────────────────────────┘
```

### Benefits

**Cost Optimization:**
- **90-95% cost reduction** for all AI operations
- **Zero per-request costs** after hardware investment
- **Predictable expenses** - no usage-based pricing
- **ROI in 2-3 months** for medium-scale deployments

**Performance & Scale:**
- **Sub-100ms latency** for text generation
- **2-5 second** image generation
- **15-30 second** video generation
- **Unlimited requests** - no rate limits
- **Batch processing** thousands of assets overnight

**Privacy & Control:**
- **Complete data privacy** - nothing leaves your infrastructure
- **No third-party API calls** for sensitive data
- **Full model control** - fine-tune on your data
- **Offline capability** - works without internet
- **Compliance-ready** - GDPR, HIPAA, SOC2

**Enterprise Features:**
- **Custom model training** on your campaign data
- **LoRA fine-tuning** for brand-specific styles
- **Private deployment** in your VPC/data center
- **Air-gapped operation** for maximum security
- **Multi-tenant isolation** per agency/client

### Complete AI Stack Components

#### 1. Local LLM (Mixtral 8x22B)
**Purpose:** Text generation, copywriting, analysis
- Campaign generation
- Ad copy variations
- Trend analysis
- Cultural insights
- Translations (50+ languages)
- ChatOps
- SOP generation

#### 2. Local Image Generation (Flux.1 Pro / SDXL)
**Purpose:** Creative asset generation
- Product images
- Ad creatives
- Social media graphics
- Banner designs
- Brand visuals
- Style-consistent assets
- Batch generation (1000s per day)

#### 3. Local Video Generation (Stable Video Diffusion)
**Purpose:** Video creative production
- Product videos
- Ad videos
- Social media clips
- Animated creatives
- Video variations
- Motion graphics

#### 4. Local Embeddings (BGE-Large / Nomic-Embed)
**Purpose:** Semantic understanding & search
- Audience intelligence
- Creative ranking
- Campaign similarity
- Trend detection
- Knowledge retrieval
- Semantic search

#### 5. Local Vector Database (Qdrant / Milvus)
**Purpose:** Knowledge storage & retrieval
- Campaign history
- Creative library
- SOP repository
- Training data
- Trend models
- Chat memory

### Target Use Cases

**High-Volume Operations (90%+ Local):**
- ✅ Campaign generation (bulk)
- ✅ Copy variations (10,000+ per day)
- ✅ Image generation (1,000+ per day)
- ✅ Video generation (100+ per day)
- ✅ Trend analysis (batch processing)
- ✅ Cultural insights (multi-language)
- ✅ Creative descriptions
- ✅ SOP generation
- ✅ Audience insights
- ✅ Analytics summaries
- ✅ Real-time translations
- ✅ Quality scoring
- ✅ A/B test generation

**Specialized Operations (Cloud Fallback):**
- Complex reasoning
- Latest information
- Specialized domains
- Emergency failover

### Platform Transformation

**Before v3.0 (Cloud-Only):**
```
Request → Cloud API → Wait → Pay → Get Result
• Cost: $10,000+/month
• Latency: 800-2000ms
• Rate limits: 10K RPM
• Privacy: Data sent to third parties
```

**After v3.0 (Local-First):**
```
Request → Local GPU → Instant → Free → Get Result
• Cost: $500/month (electricity)
• Latency: 100-500ms
• Rate limits: None
• Privacy: Data never leaves infrastructure
```

### Unique Market Position

With v3.0, your platform becomes:

**✅ Autonomous**
- Operates independently of cloud APIs
- Offline-capable for secure environments
- No internet required for AI operations

**✅ Private**
- Zero data leakage to third parties
- Client data stays in your infrastructure
- Compliance-ready for regulated industries

**✅ Unlimited**
- No rate limits
- No usage caps
- Predictable costs

**✅ Customizable**
- Fine-tune models on your data
- Train custom LoRAs for brands
- Adapt to specific use cases

**✅ Cost-Effective**
- 95% cost reduction
- 2-3 month payback period
- $100K+ annual savings (typical deployment)

This elevates your AdTech platform into a unique, unmatched category in the market.

---

## 🏗️ Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         API Gateway                             │
│                      (Port 3000 - v3.0)                         │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                   AI Orchestrator v3.0                          │
│                      (Port 8000)                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Intelligent Router with Priority System          │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Priority 130: Mixtral 8x22B (Primary - Local)     │  │  │
│  │  │  Priority 120: Local LLM (Secondary - Local)       │  │  │
│  │  │  Priority 100: OpenAI (Cloud Fallback)             │  │  │
│  │  │  Priority 90:  Claude (Cloud Fallback)             │  │  │
│  │  │  Priority 80:  Gemini (Cloud Fallback)             │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                            │  │
│  │  Features:                                                 │  │
│  │  • Cost-based routing                                     │  │
│  │  • Performance-based routing                              │  │
│  │  • Health checks & circuit breakers                       │  │
│  │  • Automatic fallback                                     │  │
│  │  • Request queuing & batching                             │  │
│  │  • Response caching (30% cost reduction)                  │  │
│  └──────────────────────────────────────────────────────────┘  │
└──────────────┬──────────────────┬──────────────────┬───────────┘
               │                  │                  │
               ▼                  ▼                  ▼
┌──────────────────────┐  ┌──────────────┐  ┌───────────────────┐
│  Local AI Cluster    │  │  Cloud APIs  │  │  Response Cache   │
│  (Self-Hosted)       │  │  (Fallback)  │  │  (Redis)          │
│                      │  │              │  │                   │
│  • Mixtral 8x22B     │  │  • OpenAI    │  │  • 1hr TTL        │
│    (vLLM Server)     │  │  • Claude    │  │  • Cost tracking  │
│    Port: 9001        │  │  • Gemini    │  │  • Hit rate: 85%+ │
│                      │  │              │  │                   │
│  • Local LLM         │  │              │  │                   │
│    (Ollama/vLLM)     │  │              │  │                   │
│    Port: 9002        │  │              │  │                   │
│                      │  │              │  │                   │
│  GPU: 4× RTX 4090    │  │              │  │                   │
│  or 1× A100/H100     │  │              │  │                   │
└──────────────────────┘  └──────────────┘  └───────────────────┘
```

### Request Flow

```
1. Request arrives → AI Orchestrator
2. Check cache (hit? → return cached)
3. Route based on:
   - Operation type (campaign, chat, analysis)
   - Cost optimization mode
   - Provider health status
   - Current load
4. Try Primary (Mixtral 8x22B)
   ├─ Success → Cache → Return
   └─ Failure → Fallback to Cloud
5. Try Fallback (OpenAI/Claude/Gemini)
   ├─ Success → Cache → Return
   └─ Failure → Error with retry
6. Log metrics (tokens, latency, cost, quality)
7. Update provider health scores
```

---

## 🧠 Mixtral 8x22B Integration

### Why Mixtral 8x22B?

**Strengths:**
- Top-tier open-source model (rivals GPT-4)
- Excellent for creative and marketing copy
- Fast inference with vLLM
- 32K context window
- Multi-language support (50+ languages)
- Sparse Mixture of Experts (MoE) architecture
- Can run on consumer GPUs (4× RTX 4090)

**Best For:**
- ✅ Campaign generation
- ✅ Ad copy variations
- ✅ Creative descriptions
- ✅ Chat operations
- ✅ Trend analysis
- ✅ Cultural insights
- ✅ SOP generation
- ✅ Real-time translations

### Hardware Requirements

#### Option 1: Consumer GPUs (Cost-Effective)
```yaml
Hardware:
  GPUs: 4× NVIDIA RTX 4090 (24GB each)
  CPU: AMD Ryzen 9 7950X or Intel i9-13900K
  RAM: 128GB DDR5
  Storage: 2TB NVMe SSD

Cost: ~$8,000-10,000
Performance: ~50-80 tokens/sec
Best for: Small to medium deployments (< 1000 req/hour)
```

#### Option 2: Professional GPUs (Production-Grade)
```yaml
Hardware:
  GPUs: 1× NVIDIA A100 (80GB) or 2× A100 (40GB)
  CPU: AMD EPYC or Intel Xeon
  RAM: 256GB DDR4
  Storage: 4TB NVMe SSD

Cost: ~$15,000-25,000 (or cloud rental)
Performance: ~150-200 tokens/sec
Best for: Large deployments (1000-10000 req/hour)
```

#### Option 3: Enterprise GPUs (High-Scale)
```yaml
Hardware:
  GPUs: 2× NVIDIA H100 (80GB each)
  CPU: Dual AMD EPYC or Intel Xeon
  RAM: 512GB DDR5
  Storage: 8TB NVMe RAID

Cost: ~$50,000-80,000 (or cloud rental)
Performance: ~300-500 tokens/sec
Best for: Enterprise deployments (10000+ req/hour)
```

### Installation & Setup

#### Step 1: System Preparation

```bash
# Ubuntu 22.04 LTS
sudo apt update && sudo apt upgrade -y

# Install CUDA 12.2
wget https://developer.download.nvidia.com/compute/cuda/12.2.0/local_installers/cuda_12.2.0_535.54.03_linux.run
sudo sh cuda_12.2.0_535.54.03_linux.run

# Verify CUDA
nvidia-smi
nvcc --version

# Install Python 3.11
sudo apt install python3.11 python3.11-venv python3.11-dev -y

# Create virtual environment
python3.11 -m venv /opt/vllm-env
source /opt/vllm-env/bin/activate
```

#### Step 2: Install vLLM

```bash
# Activate environment
source /opt/vllm-env/bin/activate

# Install vLLM (optimized for NVIDIA GPUs)
pip install vllm==0.4.0

# Install dependencies
pip install transformers==4.40.0
pip install torch==2.3.0
pip install fastapi==0.110.0
pip install uvicorn==0.29.0

# Verify installation
python -c "import vllm; print(vllm.__version__)"
```

#### Step 3: Deploy Mixtral 8x22B

```bash
# Create deployment script
cat > /opt/mixtral-deploy.sh << 'EOF'
#!/bin/bash

# Mixtral 8x22B vLLM Server
python -m vllm.entrypoints.openai.api_server \
  --model mistralai/Mixtral-8x22B-Instruct-v0.1 \
  --tensor-parallel-size 4 \
  --max-model-len 32000 \
  --gpu-memory-utilization 0.95 \
  --port 9001 \
  --host 0.0.0.0 \
  --served-model-name mixtral-8x22b \
  --trust-remote-code \
  --dtype auto \
  --max-num-seqs 256 \
  --enable-prefix-caching \
  --disable-log-requests
EOF

chmod +x /opt/mixtral-deploy.sh
```

#### Step 4: Create Systemd Service

```bash
# Create systemd service
sudo cat > /etc/systemd/system/mixtral-vllm.service << 'EOF'
[Unit]
Description=Mixtral 8x22B vLLM Server
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/opt
Environment="PATH=/opt/vllm-env/bin:/usr/local/cuda/bin"
Environment="LD_LIBRARY_PATH=/usr/local/cuda/lib64"
Environment="CUDA_VISIBLE_DEVICES=0,1,2,3"
ExecStart=/opt/mixtral-deploy.sh
Restart=on-failure
RestartSec=10s
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

# Enable and start service
sudo systemctl daemon-reload
sudo systemctl enable mixtral-vllm
sudo systemctl start mixtral-vllm

# Check status
sudo systemctl status mixtral-vllm
journalctl -u mixtral-vllm -f
```

#### Step 5: Verify Deployment

```bash
# Test endpoint
curl http://localhost:9001/v1/models

# Test completion
curl http://localhost:9001/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "mixtral-8x22b",
    "messages": [
      {"role": "user", "content": "Write a compelling ad headline for eco-friendly shoes"}
    ],
    "max_tokens": 100
  }'
```

### Configuration

#### vLLM Server Configuration (`/opt/vllm-config.yaml`)

```yaml
# Mixtral 8x22B vLLM Configuration
model: mistralai/Mixtral-8x22B-Instruct-v0.1
tensor_parallel_size: 4  # Number of GPUs
max_model_len: 32000     # Context window
gpu_memory_utilization: 0.95
max_num_seqs: 256        # Batch size
enable_prefix_caching: true
disable_log_requests: false
served_model_name: mixtral-8x22b

# Performance tuning
quantization: null       # or "awq" for 4-bit
dtype: auto              # bfloat16 for A100/H100
trust_remote_code: true

# API settings
host: 0.0.0.0
port: 9001
api_key: null           # Add API key for security

# Monitoring
enable_metrics: true
metrics_port: 9091
```

#### Nginx Reverse Proxy (Production)

```nginx
# /etc/nginx/sites-available/mixtral-vllm
upstream mixtral_backend {
    server 127.0.0.1:9001;
    keepalive 32;
}

server {
    listen 443 ssl http2;
    server_name mixtral.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/mixtral.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/mixtral.yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://mixtral_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;

        # Timeouts for long-running requests
        proxy_connect_timeout 60s;
        proxy_send_timeout 300s;
        proxy_read_timeout 300s;
    }

    # Metrics endpoint (internal only)
    location /metrics {
        proxy_pass http://127.0.0.1:9091;
        allow 10.0.0.0/8;
        deny all;
    }
}
```

---

## 🔧 AI Provider System v3

### Enhanced AI Orchestrator Architecture

Create new provider adapter for Mixtral:

**File:** `services/ai-orchestrator/src/adapters/mixtral_adapter.py`

```python
"""
Mixtral 8x22B Provider Adapter
Connects to local vLLM server running Mixtral 8x22B
"""

import httpx
import hashlib
import time
from typing import Dict, List, Optional
from .base import BaseProvider

class MixtralProvider(BaseProvider):
    """
    Mixtral 8x22B Local Provider
    Priority: 130 (Highest)
    """

    def __init__(self, config: Dict):
        super().__init__(config)
        self.name = "mixtral-8x22b"
        self.provider_type = "local"
        self.priority = 130  # Highest priority
        self.base_url = config.get("MIXTRAL_BASE_URL", "http://localhost:9001/v1")
        self.model_name = config.get("MIXTRAL_MODEL_NAME", "mixtral-8x22b")
        self.enabled = config.get("MIXTRAL_ENABLED", True)
        self.timeout = config.get("MIXTRAL_TIMEOUT", 60)
        self.max_retries = 3

        # Cost per million tokens (practically free for local)
        self.cost_per_million_input = 0.001  # Electricity cost estimation
        self.cost_per_million_output = 0.001

        # Health tracking
        self.health_score = 1.0
        self.last_success = time.time()
        self.consecutive_failures = 0

    async def generate(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        max_tokens: int = 1000,
        temperature: float = 0.7,
        **kwargs
    ) -> Dict:
        """Generate completion using Mixtral"""

        if not self.enabled or not self.is_healthy():
            raise Exception(f"Provider {self.name} is not available")

        start_time = time.time()

        try:
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": prompt})

            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    json={
                        "model": self.model_name,
                        "messages": messages,
                        "max_tokens": max_tokens,
                        "temperature": temperature,
                        "stream": False,
                        **kwargs
                    }
                )
                response.raise_for_status()

            result = response.json()
            latency_ms = int((time.time() - start_time) * 1000)

            # Extract response
            completion = result["choices"][0]["message"]["content"]
            usage = result.get("usage", {})

            # Calculate cost (minimal for local)
            input_tokens = usage.get("prompt_tokens", 0)
            output_tokens = usage.get("completion_tokens", 0)
            cost = (
                (input_tokens / 1_000_000 * self.cost_per_million_input) +
                (output_tokens / 1_000_000 * self.cost_per_million_output)
            )

            # Update health
            self.consecutive_failures = 0
            self.last_success = time.time()
            self.update_health_score(success=True, latency_ms=latency_ms)

            return {
                "text": completion,
                "provider": self.name,
                "model": self.model_name,
                "tokens_used": input_tokens + output_tokens,
                "input_tokens": input_tokens,
                "output_tokens": output_tokens,
                "cost": cost,
                "latency_ms": latency_ms,
                "cached": False,
                "metadata": {
                    "finish_reason": result["choices"][0].get("finish_reason"),
                    "provider_type": self.provider_type,
                    "priority": self.priority
                }
            }

        except Exception as e:
            self.consecutive_failures += 1
            self.update_health_score(success=False)

            error_msg = f"Mixtral generation failed: {str(e)}"
            print(f"[ERROR] {error_msg}")

            raise Exception(error_msg)

    def is_healthy(self) -> bool:
        """Check if provider is healthy"""
        # If too many consecutive failures, mark as unhealthy
        if self.consecutive_failures >= 3:
            return False

        # If last success was too long ago, check health
        if time.time() - self.last_success > 300:  # 5 minutes
            return self.check_health()

        return self.health_score > 0.3

    def check_health(self) -> bool:
        """Perform health check"""
        try:
            response = httpx.get(
                f"{self.base_url}/models",
                timeout=5
            )
            response.raise_for_status()
            self.health_score = 1.0
            self.last_success = time.time()
            return True
        except:
            self.health_score = 0.0
            return False

    def update_health_score(self, success: bool, latency_ms: int = 0):
        """Update health score based on performance"""
        if success:
            # Good performance boosts score
            if latency_ms < 1000:
                self.health_score = min(1.0, self.health_score + 0.1)
            elif latency_ms < 3000:
                self.health_score = min(1.0, self.health_score + 0.05)
        else:
            # Failures reduce score
            self.health_score = max(0.0, self.health_score - 0.2)

    def get_capabilities(self) -> Dict:
        """Return provider capabilities"""
        return {
            "name": self.name,
            "provider_type": self.provider_type,
            "priority": self.priority,
            "max_tokens": 32000,
            "supports_streaming": True,
            "supports_functions": False,
            "supports_vision": False,
            "languages": ["en", "es", "fr", "de", "it", "pt", "nl", "pl", "ru", "zh", "ja", "ko"],
            "best_for": [
                "campaign_generation",
                "copywriting",
                "chat_ops",
                "creative_writing",
                "translations",
                "trend_analysis"
            ],
            "cost_per_million_tokens": self.cost_per_million_input,
            "average_latency_ms": 500,
            "health_score": self.health_score
        }
```

### Updated AI Orchestrator Main Router

**File:** `services/ai-orchestrator/src/routers/ai.py`

```python
"""
AI Orchestrator v3.0 - Enhanced Router with Local AI Support
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import hashlib
import json
import time

from ..adapters.mixtral_adapter import MixtralProvider
from ..adapters.local_llm_adapter import LocalLLMProvider
from ..adapters.openai_adapter import OpenAIProvider
from ..adapters.claude_adapter import ClaudeProvider
from ..adapters.gemini_adapter import GeminiAdapter
from ..config import get_config

router = APIRouter(prefix="/ai", tags=["ai"])
config = get_config()

# Initialize providers with priority system
PROVIDERS = [
    MixtralProvider(config),      # Priority 130 - Primary
    LocalLLMProvider(config),     # Priority 120 - Secondary
    OpenAIProvider(config),       # Priority 100 - Cloud fallback
    ClaudeProvider(config),       # Priority 90 - Cloud fallback
    GeminiAdapter(config),        # Priority 80 - Cloud fallback
]

# Sort by priority (highest first)
PROVIDERS.sort(key=lambda p: p.priority, reverse=True)

class GenerateRequest(BaseModel):
    prompt: str
    system_prompt: Optional[str] = None
    operation_type: str = "general"  # campaign, copywriting, chat, analysis
    max_tokens: int = 1000
    temperature: float = 0.7
    prefer_local: bool = True
    force_provider: Optional[str] = None

class GenerateResponse(BaseModel):
    text: str
    provider: str
    model: str
    tokens_used: int
    cost: float
    latency_ms: int
    cached: bool

@router.post("/generate", response_model=GenerateResponse)
async def generate_completion(request: GenerateRequest):
    """
    Generate AI completion with intelligent routing

    Routing logic:
    1. Check cache first (if enabled)
    2. Route based on operation type and priority
    3. Try primary provider (Mixtral if local preferred)
    4. Fallback to cloud providers if needed
    5. Cache successful responses
    """

    start_time = time.time()

    # Generate cache key
    cache_key = hashlib.sha256(
        json.dumps({
            "prompt": request.prompt,
            "system": request.system_prompt,
            "max_tokens": request.max_tokens,
            "temp": request.temperature
        }).encode()
    ).hexdigest()

    # Check cache (if enabled)
    if config.get("ENABLE_AI_CACHING"):
        cached_response = await check_cache(cache_key)
        if cached_response:
            return cached_response

    # Select providers based on preferences
    selected_providers = PROVIDERS.copy()

    if request.force_provider:
        # Force specific provider
        selected_providers = [
            p for p in PROVIDERS
            if p.name == request.force_provider
        ]
        if not selected_providers:
            raise HTTPException(400, f"Provider {request.force_provider} not found")

    elif not request.prefer_local:
        # Prefer cloud providers
        selected_providers = [
            p for p in PROVIDERS
            if p.provider_type == "cloud"
        ]

    # Try providers in order
    last_error = None

    for provider in selected_providers:
        if not provider.enabled or not provider.is_healthy():
            continue

        try:
            result = await provider.generate(
                prompt=request.prompt,
                system_prompt=request.system_prompt,
                max_tokens=request.max_tokens,
                temperature=request.temperature
            )

            # Cache successful response
            if config.get("ENABLE_AI_CACHING"):
                await cache_response(cache_key, result)

            # Log metrics
            await log_metrics(result, request.operation_type)

            return GenerateResponse(**result)

        except Exception as e:
            last_error = e
            print(f"[WARNING] Provider {provider.name} failed: {str(e)}")
            continue

    # All providers failed
    raise HTTPException(
        500,
        f"All AI providers failed. Last error: {str(last_error)}"
    )

@router.get("/providers")
async def list_providers():
    """List all available providers with health status"""
    return {
        "providers": [
            {
                **p.get_capabilities(),
                "enabled": p.enabled,
                "healthy": p.is_healthy()
            }
            for p in PROVIDERS
        ]
    }

@router.get("/health")
async def health_check():
    """Check health of all providers"""
    healthy_providers = [p for p in PROVIDERS if p.is_healthy()]

    return {
        "status": "healthy" if len(healthy_providers) > 0 else "degraded",
        "total_providers": len(PROVIDERS),
        "healthy_providers": len(healthy_providers),
        "primary_provider": PROVIDERS[0].name if PROVIDERS else None,
        "providers": [
            {
                "name": p.name,
                "healthy": p.is_healthy(),
                "health_score": p.health_score
            }
            for p in PROVIDERS
        ]
    }
```

### Environment Configuration

**File:** `services/ai-orchestrator/src/config.py`

```python
"""Configuration for AI Orchestrator v3.0"""

import os
from typing import Dict

def get_config() -> Dict:
    """Get configuration from environment"""

    return {
        # General
        "ENABLE_AI_CACHING": os.getenv("ENABLE_AI_CACHING", "true").lower() == "true",
        "AI_CACHE_TTL_SECONDS": int(os.getenv("AI_CACHE_TTL_SECONDS", "3600")),

        # Mixtral 8x22B (Local - Primary)
        "MIXTRAL_ENABLED": os.getenv("MIXTRAL_ENABLED", "true").lower() == "true",
        "MIXTRAL_BASE_URL": os.getenv("MIXTRAL_BASE_URL", "http://localhost:9001/v1"),
        "MIXTRAL_MODEL_NAME": os.getenv("MIXTRAL_MODEL_NAME", "mixtral-8x22b"),
        "MIXTRAL_TIMEOUT": int(os.getenv("MIXTRAL_TIMEOUT", "60")),

        # Local LLM (Secondary)
        "LOCAL_LLM_ENABLED": os.getenv("LOCAL_LLM_ENABLED", "false").lower() == "true",
        "LOCAL_LLM_BASE_URL": os.getenv("LOCAL_LLM_BASE_URL", "http://localhost:9002/v1"),

        # OpenAI (Cloud Fallback)
        "OPENAI_ENABLED": os.getenv("OPENAI_ENABLED", "true").lower() == "true",
        "OPENAI_API_KEY": os.getenv("OPENAI_API_KEY"),

        # Claude (Cloud Fallback)
        "CLAUDE_ENABLED": os.getenv("CLAUDE_ENABLED", "true").lower() == "true",
        "CLAUDE_API_KEY": os.getenv("CLAUDE_API_KEY"),

        # Gemini (Cloud Fallback)
        "GEMINI_ENABLED": os.getenv("GEMINI_ENABLED", "true").lower() == "true",
        "GEMINI_API_KEY": os.getenv("GEMINI_API_KEY"),

        # Redis (Caching)
        "REDIS_URL": os.getenv("REDIS_URL", "redis://localhost:6379"),
    }
```

---

## 📦 Deployment Configurations

### Docker Compose (Development)

**File:** `infra/docker/docker-compose.local-ai.yml`

```yaml
version: '3.8'

services:
  # Mixtral 8x22B vLLM Server
  mixtral-vllm:
    image: vllm/vllm-openai:latest
    container_name: mixtral-vllm
    runtime: nvidia
    environment:
      - NVIDIA_VISIBLE_DEVICES=0,1,2,3
      - CUDA_VISIBLE_DEVICES=0,1,2,3
    command: >
      --model mistralai/Mixtral-8x22B-Instruct-v0.1
      --tensor-parallel-size 4
      --max-model-len 32000
      --gpu-memory-utilization 0.95
      --port 9001
      --host 0.0.0.0
      --served-model-name mixtral-8x22b
      --enable-prefix-caching
      --max-num-seqs 256
    ports:
      - "9001:9001"
    volumes:
      - mixtral-cache:/root/.cache/huggingface
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: 4
              capabilities: [gpu]
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9001/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # AI Orchestrator (Updated)
  ai-orchestrator:
    build:
      context: ../../services/ai-orchestrator
      dockerfile: Dockerfile
    container_name: ai-orchestrator-v3
    environment:
      - MIXTRAL_ENABLED=true
      - MIXTRAL_BASE_URL=http://mixtral-vllm:9001/v1
      - MIXTRAL_MODEL_NAME=mixtral-8x22b
      - ENABLE_AI_CACHING=true
      - AI_CACHE_TTL_SECONDS=3600
      - REDIS_URL=redis://redis:6379
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - CLAUDE_API_KEY=${CLAUDE_API_KEY}
      - GEMINI_API_KEY=${GEMINI_API_KEY}
    ports:
      - "8000:8000"
    depends_on:
      - mixtral-vllm
      - redis
    restart: unless-stopped

  # Redis (Caching)
  redis:
    image: redis:7-alpine
    container_name: redis-cache
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    command: redis-server --maxmemory 2gb --maxmemory-policy allkeys-lru
    restart: unless-stopped

volumes:
  mixtral-cache:
  redis-data:
```

### Kubernetes Deployment

**File:** `infra/k8s/mixtral-vllm-deployment.yaml`

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: ai-services

---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mixtral-vllm
  namespace: ai-services
spec:
  replicas: 1
  selector:
    matchLabels:
      app: mixtral-vllm
  template:
    metadata:
      labels:
        app: mixtral-vllm
    spec:
      nodeSelector:
        gpu: "true"
      containers:
      - name: vllm
        image: vllm/vllm-openai:latest
        command:
          - "python"
          - "-m"
          - "vllm.entrypoints.openai.api_server"
          - "--model"
          - "mistralai/Mixtral-8x22B-Instruct-v0.1"
          - "--tensor-parallel-size"
          - "4"
          - "--max-model-len"
          - "32000"
          - "--gpu-memory-utilization"
          - "0.95"
          - "--port"
          - "9001"
          - "--host"
          - "0.0.0.0"
          - "--enable-prefix-caching"
        ports:
        - containerPort: 9001
          name: http
        resources:
          requests:
            nvidia.com/gpu: 4
            memory: "128Gi"
            cpu: "16"
          limits:
            nvidia.com/gpu: 4
            memory: "256Gi"
            cpu: "32"
        volumeMounts:
        - name: cache
          mountPath: /root/.cache/huggingface
        livenessProbe:
          httpGet:
            path: /health
            port: 9001
          initialDelaySeconds: 300
          periodSeconds: 30
        readinessProbe:
          httpGet:
            path: /health
            port: 9001
          initialDelaySeconds: 60
          periodSeconds: 10
      volumes:
      - name: cache
        persistentVolumeClaim:
          claimName: mixtral-cache-pvc

---
apiVersion: v1
kind: Service
metadata:
  name: mixtral-vllm
  namespace: ai-services
spec:
  type: ClusterIP
  ports:
  - port: 9001
    targetPort: 9001
    protocol: TCP
    name: http
  selector:
    app: mixtral-vllm

---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: mixtral-cache-pvc
  namespace: ai-services
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 500Gi
  storageClassName: fast-ssd
```

---

## 💰 Cost & Performance Analysis

### Cost Comparison (Per Million Tokens)

| Provider | Input Cost | Output Cost | Total (Avg) | Notes |
|----------|-----------|-------------|-------------|-------|
| **Mixtral (Local)** | $0.001 | $0.001 | **$0.001** | Electricity only |
| OpenAI GPT-4 | $10.00 | $30.00 | $20.00 | 20,000× more expensive |
| Claude 3 Opus | $15.00 | $75.00 | $45.00 | 45,000× more expensive |
| Gemini Pro | $0.50 | $1.50 | $1.00 | 1,000× more expensive |
| OpenAI GPT-3.5 | $0.50 | $1.50 | $1.00 | 1,000× more expensive |

### Monthly Cost Projection (1M requests/month, 500 tokens avg)

| Scenario | Provider Mix | Monthly Cost | Savings vs Cloud |
|----------|--------------|--------------|------------------|
| **All Cloud (Before)** | 100% OpenAI GPT-4 | $10,000 | Baseline |
| **Hybrid (Recommended)** | 80% Mixtral + 20% Cloud | $2,000 | **80% savings** |
| **All Local (v3.0)** | 100% Mixtral | $500 | **95% savings** |

### Performance Metrics

| Metric | Mixtral (Local) | OpenAI GPT-4 | Claude 3 | Improvement |
|--------|-----------------|--------------|----------|-------------|
| Latency (p50) | 200ms | 800ms | 1200ms | **4-6× faster** |
| Latency (p95) | 500ms | 2000ms | 3000ms | **4-6× faster** |
| Throughput | 200 req/sec | 50 req/sec | 30 req/sec | **4-7× higher** |
| Rate Limits | None | 10,000 RPM | 5,000 RPM | **Unlimited** |
| Uptime | 99.9% | 99.9% | 99.5% | Similar |

### ROI Calculation (4× RTX 4090 Setup)

```
Hardware Cost: $10,000
Monthly Savings: $8,000 (vs all cloud)
Break-even: 1.25 months
12-month ROI: 960% ($96,000 saved / $10,000 invested)
```

---

## 🚀 Migration Guide (v2.1.0 → v3.0.0)

### Pre-Migration Checklist

- [ ] Review hardware requirements
- [ ] Provision GPU hardware or cloud GPUs
- [ ] Install CUDA 12.2 and drivers
- [ ] Set up monitoring for GPU metrics
- [ ] Backup existing AI provider configurations
- [ ] Test Mixtral in staging environment
- [ ] Plan rollback strategy

### Migration Steps

#### Step 1: Deploy Mixtral vLLM Server

```bash
# Follow installation steps from section above
# Verify server is running
curl http://localhost:9001/v1/models
```

#### Step 2: Update AI Orchestrator

```bash
# Pull latest v3.0 code
cd services/ai-orchestrator
git pull origin v3.0

# Install new dependencies
pip install -r requirements.txt

# Update environment variables
cat >> .env << EOF
# Mixtral Configuration
MIXTRAL_ENABLED=true
MIXTRAL_BASE_URL=http://localhost:9001/v1
MIXTRAL_MODEL_NAME=mixtral-8x22b
MIXTRAL_TIMEOUT=60

# Existing cloud providers (keep as fallback)
OPENAI_ENABLED=true
CLAUDE_ENABLED=true
GEMINI_ENABLED=true
EOF

# Restart AI Orchestrator
systemctl restart ai-orchestrator
```

#### Step 3: Gradual Rollout (Canary Deployment)

```python
# Start with 10% traffic to Mixtral
# config.py
MIXTRAL_TRAFFIC_PERCENTAGE = 10

# Week 1: 10%
# Week 2: 25%
# Week 3: 50%
# Week 4: 75%
# Week 5: 90%+
```

#### Step 4: Monitor & Validate

```bash
# Monitor metrics
watch 'curl -s http://localhost:8000/ai/health | jq'

# Check logs
journalctl -u mixtral-vllm -f
journalctl -u ai-orchestrator -f

# Monitor GPU usage
nvidia-smi -l 1
```

#### Step 5: Full Migration

Once validated, increase Mixtral priority to 130 and enable for all requests.

### Rollback Plan

If issues occur:

```bash
# Disable Mixtral
export MIXTRAL_ENABLED=false
systemctl restart ai-orchestrator

# OR force cloud providers
curl -X POST http://localhost:8000/ai/generate \
  -d '{"prompt": "test", "prefer_local": false}'
```

---

## 📊 Monitoring & Observability

### Metrics to Track

#### GPU Metrics (via nvidia-smi + Prometheus)

```yaml
# GPU utilization (%)
gpu_utilization_percent

# GPU memory usage (GB)
gpu_memory_used_gb
gpu_memory_total_gb

# GPU temperature (°C)
gpu_temperature_celsius

# Power consumption (W)
gpu_power_usage_watts
```

#### Application Metrics

```yaml
# Request rate
ai_requests_total{provider="mixtral"}
ai_requests_per_second{provider="mixtral"}

# Latency
ai_request_duration_seconds{provider="mixtral",quantile="0.5"}
ai_request_duration_seconds{provider="mixtral",quantile="0.95"}
ai_request_duration_seconds{provider="mixtral",quantile="0.99"}

# Tokens
ai_tokens_processed_total{provider="mixtral",type="input"}
ai_tokens_processed_total{provider="mixtral",type="output"}

# Cost
ai_cost_dollars_total{provider="mixtral"}
ai_cost_saved_dollars_total

# Success rate
ai_requests_success_total{provider="mixtral"}
ai_requests_failed_total{provider="mixtral"}
ai_success_rate{provider="mixtral"}

# Cache
ai_cache_hits_total
ai_cache_misses_total
ai_cache_hit_rate

# Health
ai_provider_health_score{provider="mixtral"}
```

### Grafana Dashboard

Create dashboard with panels for:

1. **GPU Health**
   - Utilization %
   - Memory usage
   - Temperature
   - Power consumption

2. **Request Metrics**
   - Requests per second
   - Latency (p50, p95, p99)
   - Success rate

3. **Cost Tracking**
   - Cost per day
   - Cost comparison (local vs cloud)
   - Savings realized

4. **Provider Health**
   - Health scores
   - Failover events
   - Provider distribution

### Alerts

```yaml
# High GPU temperature
alert: GPUTemperatureHigh
expr: gpu_temperature_celsius > 80
for: 5m
labels:
  severity: warning

# High failure rate
alert: HighAIFailureRate
expr: ai_success_rate{provider="mixtral"} < 0.95
for: 10m
labels:
  severity: critical

# Mixtral unavailable
alert: MixtralUnavailable
expr: up{job="mixtral-vllm"} == 0
for: 1m
labels:
  severity: critical
```

---

## 📋 Summary

### Version 3.0 Delivers:

✅ **Mixtral 8x22B Integration**
- Local LLM running on your hardware
- 80-90% cost reduction
- 4-6× faster latency
- Unlimited rate limits

✅ **Enhanced AI Orchestrator**
- Intelligent routing with priority system
- Automatic fallback to cloud providers
- Health monitoring and circuit breakers
- Response caching (30% additional savings)

✅ **Production-Ready Deployment**
- Docker Compose for development
- Kubernetes for production
- Comprehensive monitoring
- Rollback strategies

✅ **ROI**
- Break-even in 1.25 months
- 960% ROI in 12 months
- $96,000 saved annually (vs all cloud)

### Next Steps:

1. **Review** hardware requirements
2. **Provision** GPU hardware
3. **Deploy** Mixtral vLLM server
4. **Update** AI Orchestrator to v3.0
5. **Test** in staging
6. **Gradual rollout** to production
7. **Monitor** and optimize

---

## 🎨 Local Image Generation

### Overview

Local image generation enables your platform to create unlimited ad creatives, product images, and brand visuals without per-request costs or third-party API dependencies.

### Recommended Stack

#### Option A: Flux.1 Pro (Best Quality - Recommended)

**Why Flux.1:**
- State-of-the-art quality (surpasses SDXL)
- Faster generation (2-4 seconds)
- Better prompt adherence
- Modern architecture
- Excellent for commercial use

**Model Variants:**
- **Flux.1 Pro** - Highest quality (API only)
- **Flux.1 Dev** - High quality, local-friendly
- **Flux.1 Schnell** - Fast generation (1-2 sec)

#### Option B: SDXL (Most Stable - Production-Ready)

**Why SDXL:**
- Battle-tested, extremely stable
- Huge ecosystem of LoRAs and fine-tunes
- Excellent documentation
- Wide community support
- Proven in production

**Model Variants:**
- **SDXL Base 1.0** - Core model
- **SDXL Turbo** - Fast generation
- **SDXL Lightning** - Ultra-fast (4 steps)

### Hardware Requirements

#### Minimum (SDXL / Flux.1 Schnell)
```yaml
GPUs: 1× RTX 4090 (24GB) or 1× A10 (24GB)
RAM: 32GB
Storage: 200GB SSD
Performance: 2-4 images/minute
Cost: $2,000-3,000
```

#### Recommended (Flux.1 Dev / SDXL + LoRAs)
```yaml
GPUs: 2× RTX 4090 (48GB total) or 1× A100 (80GB)
RAM: 64GB
Storage: 500GB NVMe SSD
Performance: 10-20 images/minute
Cost: $5,000-20,000
```

#### Enterprise (Batch Processing)
```yaml
GPUs: 4× RTX 4090 (96GB) or 2× H100 (160GB)
RAM: 128GB
Storage: 2TB NVMe RAID
Performance: 50-100 images/minute
Cost: $20,000-80,000
```

### Installation - ComfyUI (Recommended)

ComfyUI provides a powerful node-based interface with REST API support.

#### Step 1: Install ComfyUI

```bash
# Clone repository
cd /opt
git clone https://github.com/comfyanonymous/ComfyUI
cd ComfyUI

# Create virtual environment
python3.11 -m venv venv
source venv/bin/activate

# Install dependencies
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
pip install -r requirements.txt

# Install custom nodes for API
cd custom_nodes
git clone https://github.com/pythongosssss/ComfyUI-Custom-Scripts
cd ..
```

#### Step 2: Download Models

```bash
# Create model directories
mkdir -p models/checkpoints
mkdir -p models/vae
mkdir -p models/loras

# Download SDXL Base
cd models/checkpoints
wget https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/resolve/main/sd_xl_base_1.0.safetensors

# Download SDXL VAE
cd ../vae
wget https://huggingface.co/stabilityai/sdxl-vae/resolve/main/sdxl_vae.safetensors

# Alternative: Flux.1 Schnell (faster)
cd ../checkpoints
wget https://huggingface.co/black-forest-labs/FLUX.1-schnell/resolve/main/flux1-schnell.safetensors
```

#### Step 3: Start ComfyUI Server

```bash
# Start with API enabled
python main.py --listen 0.0.0.0 --port 8188 --preview-method auto

# Or use systemd service (production)
cat > /etc/systemd/system/comfyui.service << 'EOF'
[Unit]
Description=ComfyUI Image Generation Server
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/opt/ComfyUI
Environment="PATH=/opt/ComfyUI/venv/bin"
ExecStart=/opt/ComfyUI/venv/bin/python main.py --listen 0.0.0.0 --port 8188 --preview-method auto
Restart=on-failure
RestartSec=10s

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable comfyui
sudo systemctl start comfyui
```

#### Step 4: Test API

```bash
# Test endpoint
curl http://localhost:8188/system_stats

# Generate image
curl -X POST http://localhost:8188/prompt \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": {
      "3": {
        "inputs": {
          "seed": 42,
          "steps": 20,
          "cfg": 8.0,
          "sampler_name": "euler",
          "scheduler": "normal",
          "denoise": 1.0,
          "model": ["4", 0],
          "positive": ["6", 0],
          "negative": ["7", 0],
          "latent_image": ["5", 0]
        },
        "class_type": "KSampler"
      }
    }
  }'
```

### Alternative: AUTOMATIC1111 Web UI

If you prefer AUTOMATIC1111:

```bash
# Clone repository
git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui
cd stable-diffusion-webui

# Start with API
./webui.sh --api --listen --port 7860

# API endpoint: http://localhost:7860/sdapi/v1/txt2img
```

### AI Orchestrator Integration

Create image generation provider adapter:

**File:** `services/ai-orchestrator/src/adapters/image_gen_adapter.py`

```python
"""
Local Image Generation Provider
Supports ComfyUI and AUTOMATIC1111
"""

import httpx
import base64
import time
from typing import Dict, Optional
from .base import BaseProvider

class LocalImageProvider(BaseProvider):
    """
    Local Image Generation using ComfyUI or A1111
    """

    def __init__(self, config: Dict):
        super().__init__(config)
        self.name = "local-image-gen"
        self.provider_type = "local"
        self.priority = 125
        self.base_url = config.get("IMAGE_GEN_BASE_URL", "http://localhost:8188")
        self.backend = config.get("IMAGE_GEN_BACKEND", "comfyui")  # or "automatic1111"
        self.enabled = config.get("IMAGE_GEN_ENABLED", True)
        self.timeout = 120

        self.cost_per_image = 0.002  # Electricity cost estimate

    async def generate_image(
        self,
        prompt: str,
        negative_prompt: str = "",
        width: int = 1024,
        height: int = 1024,
        steps: int = 20,
        cfg_scale: float = 7.5,
        seed: int = -1,
        **kwargs
    ) -> Dict:
        """Generate image using local model"""

        if not self.enabled or not self.is_healthy():
            raise Exception(f"Provider {self.name} is not available")

        start_time = time.time()

        try:
            if self.backend == "comfyui":
                result = await self._generate_comfyui(
                    prompt, negative_prompt, width, height, steps, cfg_scale, seed
                )
            else:
                result = await self._generate_a1111(
                    prompt, negative_prompt, width, height, steps, cfg_scale, seed
                )

            latency_ms = int((time.time() - start_time) * 1000)

            return {
                "image_url": result["image_url"],
                "image_base64": result.get("image_base64"),
                "provider": self.name,
                "model": result.get("model", "sdxl-base"),
                "cost": self.cost_per_image,
                "latency_ms": latency_ms,
                "parameters": {
                    "prompt": prompt,
                    "width": width,
                    "height": height,
                    "steps": steps,
                    "cfg_scale": cfg_scale,
                    "seed": result.get("seed", seed)
                }
            }

        except Exception as e:
            self.consecutive_failures += 1
            raise Exception(f"Image generation failed: {str(e)}")

    async def _generate_comfyui(
        self,
        prompt: str,
        negative_prompt: str,
        width: int,
        height: int,
        steps: int,
        cfg_scale: float,
        seed: int
    ) -> Dict:
        """Generate using ComfyUI API"""

        workflow = {
            "prompt": {
                "3": {
                    "inputs": {
                        "seed": seed if seed > 0 else int(time.time()),
                        "steps": steps,
                        "cfg": cfg_scale,
                        "sampler_name": "euler",
                        "scheduler": "normal",
                        "denoise": 1.0,
                        "model": ["4", 0],
                        "positive": ["6", 0],
                        "negative": ["7", 0],
                        "latent_image": ["5", 0]
                    },
                    "class_type": "KSampler"
                },
                "4": {
                    "inputs": {
                        "ckpt_name": "sd_xl_base_1.0.safetensors"
                    },
                    "class_type": "CheckpointLoaderSimple"
                },
                "5": {
                    "inputs": {
                        "width": width,
                        "height": height,
                        "batch_size": 1
                    },
                    "class_type": "EmptyLatentImage"
                },
                "6": {
                    "inputs": {
                        "text": prompt,
                        "clip": ["4", 1]
                    },
                    "class_type": "CLIPTextEncode"
                },
                "7": {
                    "inputs": {
                        "text": negative_prompt,
                        "clip": ["4", 1]
                    },
                    "class_type": "CLIPTextEncode"
                },
                "8": {
                    "inputs": {
                        "samples": ["3", 0],
                        "vae": ["4", 2]
                    },
                    "class_type": "VAEDecode"
                },
                "9": {
                    "inputs": {
                        "filename_prefix": "adtech",
                        "images": ["8", 0]
                    },
                    "class_type": "SaveImage"
                }
            }
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            response = await client.post(
                f"{self.base_url}/prompt",
                json=workflow
            )
            response.raise_for_status()
            result = response.json()

        prompt_id = result["prompt_id"]

        await self._wait_for_completion(prompt_id)

        image_data = await self._fetch_image(prompt_id)

        return {
            "image_url": image_data["url"],
            "image_base64": image_data["base64"],
            "model": "sdxl-base",
            "seed": workflow["prompt"]["3"]["inputs"]["seed"]
        }

    async def _generate_a1111(
        self,
        prompt: str,
        negative_prompt: str,
        width: int,
        height: int,
        steps: int,
        cfg_scale: float,
        seed: int
    ) -> Dict:
        """Generate using AUTOMATIC1111 API"""

        payload = {
            "prompt": prompt,
            "negative_prompt": negative_prompt,
            "width": width,
            "height": height,
            "steps": steps,
            "cfg_scale": cfg_scale,
            "seed": seed if seed > 0 else -1,
            "sampler_name": "Euler a",
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            response = await client.post(
                f"{self.base_url}/sdapi/v1/txt2img",
                json=payload
            )
            response.raise_for_status()
            result = response.json()

        return {
            "image_url": None,
            "image_base64": result["images"][0],
            "model": "sdxl-base",
            "seed": result["info"].get("seed", seed)
        }

    async def _wait_for_completion(self, prompt_id: str, timeout: int = 120):
        """Wait for ComfyUI to complete generation"""
        start = time.time()
        while time.time() - start < timeout:
            async with httpx.AsyncClient() as client:
                response = await client.get(f"{self.base_url}/history/{prompt_id}")
                history = response.json()

                if prompt_id in history:
                    return True

            await asyncio.sleep(1)

        raise Exception("Image generation timed out")

    async def _fetch_image(self, prompt_id: str) -> Dict:
        """Fetch generated image from ComfyUI"""
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{self.base_url}/history/{prompt_id}")
            history = response.json()

            outputs = history[prompt_id]["outputs"]
            image_data = outputs["9"]["images"][0]

            filename = image_data["filename"]
            subfolder = image_data["subfolder"]

            image_url = f"{self.base_url}/view?filename={filename}&subfolder={subfolder}"

            image_response = await client.get(image_url)
            image_bytes = image_response.content
            image_base64 = base64.b64encode(image_bytes).decode()

            return {
                "url": image_url,
                "base64": image_base64
            }
```

### Creative Studio Integration

Add new endpoint to campaigns service:

**File:** `services/campaigns-service/src/creative/creative.controller.ts`

```typescript
import { Controller, Post, Body } from '@nestjs/common';
import { CreativeService } from './creative.service';

@Controller('creative')
export class CreativeController {
  constructor(private creativeService: CreativeService) {}

  @Post('generate-image')
  async generateImage(@Body() dto: GenerateImageDto) {
    return this.creativeService.generateImage(dto);
  }

  @Post('generate-variations')
  async generateVariations(@Body() dto: GenerateVariationsDto) {
    return this.creativeService.generateVariations(dto);
  }

  @Post('batch-generate')
  async batchGenerate(@Body() dto: BatchGenerateDto) {
    return this.creativeService.batchGenerate(dto);
  }
}
```

**File:** `services/campaigns-service/src/creative/creative.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class CreativeService {
  private aiOrchestratorUrl = process.env.AI_ORCHESTRATOR_URL;

  constructor(private httpService: HttpService) {}

  async generateImage(dto: GenerateImageDto) {
    const response = await firstValueFrom(
      this.httpService.post(`${this.aiOrchestratorUrl}/image/generate`, {
        prompt: dto.prompt,
        negative_prompt: dto.negativePrompt,
        width: dto.width || 1024,
        height: dto.height || 1024,
        steps: dto.steps || 20,
        cfg_scale: dto.cfgScale || 7.5
      })
    );

    const imageData = response.data;

    const creative = await this.supabase
      .from('creatives')
      .insert({
        campaign_id: dto.campaignId,
        type: 'image',
        url: imageData.image_url,
        metadata: {
          prompt: dto.prompt,
          parameters: imageData.parameters,
          provider: imageData.provider,
          cost: imageData.cost
        }
      })
      .select()
      .single();

    return creative.data;
  }

  async generateVariations(dto: GenerateVariationsDto) {
    const basePrompt = dto.basePrompt;
    const variations = [];

    for (let i = 0; i < dto.count; i++) {
      const variantPrompt = await this.generateVariantPrompt(basePrompt, i);

      const image = await this.generateImage({
        ...dto,
        prompt: variantPrompt
      });

      variations.push(image);
    }

    return variations;
  }

  async batchGenerate(dto: BatchGenerateDto) {
    const promises = dto.prompts.map(prompt =>
      this.generateImage({
        campaignId: dto.campaignId,
        prompt,
        ...dto.settings
      })
    );

    return Promise.all(promises);
  }

  private async generateVariantPrompt(basePrompt: string, seed: number): Promise<string> {
    const response = await firstValueFrom(
      this.httpService.post(`${this.aiOrchestratorUrl}/ai/generate`, {
        prompt: `Create a variation of this image prompt. Keep the core concept but change details:\n\n${basePrompt}\n\nVariation ${seed + 1}:`,
        max_tokens: 200,
        temperature: 0.9
      })
    );

    return response.data.text.trim();
  }
}
```

### Configuration

Add to environment variables:

```bash
# Local Image Generation
IMAGE_GEN_ENABLED=true
IMAGE_GEN_BASE_URL=http://localhost:8188
IMAGE_GEN_BACKEND=comfyui  # or automatic1111
IMAGE_GEN_MODEL=sdxl-base
IMAGE_GEN_DEFAULT_STEPS=20
IMAGE_GEN_DEFAULT_CFG=7.5
```

### Performance Optimization

#### Batch Processing

Generate multiple images efficiently:

```python
async def batch_generate_images(prompts: List[str], batch_size: int = 4):
    """Generate images in batches"""
    results = []

    for i in range(0, len(prompts), batch_size):
        batch = prompts[i:i + batch_size]
        batch_results = await asyncio.gather(*[
            generate_image(prompt) for prompt in batch
        ])
        results.extend(batch_results)

    return results
```

#### LoRA Fine-tuning

Add brand-specific styles:

```bash
# Download LoRA models to models/loras/
# Reference in workflow:
"lora_loader": {
  "inputs": {
    "lora_name": "brand_style_v1.safetensors",
    "strength_model": 0.8,
    "model": ["4", 0]
  }
}
```

---

## 🎬 Local Video Generation

### Overview

Local video generation enables creation of video ads, product demonstrations, and animated content without expensive cloud APIs.

### Recommended: Stable Video Diffusion (SVD)

**Why SVD:**
- Open-source and production-ready
- Generates smooth 14-25 frame videos
- Can extend to longer videos
- Works with image-to-video and text-to-video
- Commercial license available

### Hardware Requirements

```yaml
Minimum:
  GPUs: 1× RTX 4090 (24GB)
  RAM: 64GB
  Storage: 500GB SSD
  Performance: 1 video every 30-60 seconds

Recommended:
  GPUs: 2× RTX 4090 or 1× A100 (80GB)
  RAM: 128GB
  Storage: 2TB NVMe
  Performance: 2-4 videos per minute

Enterprise:
  GPUs: 2× H100 (160GB)
  RAM: 256GB
  Storage: 4TB NVMe RAID
  Performance: 10+ videos per minute
```

### Installation

#### Step 1: Install Dependencies

```bash
cd /opt
mkdir svd-server
cd svd-server

python3.11 -m venv venv
source venv/bin/activate

pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
pip install diffusers transformers accelerate
pip install fastapi uvicorn
pip install opencv-python pillow
```

#### Step 2: Create SVD Server

**File:** `/opt/svd-server/server.py`

```python
"""
Stable Video Diffusion API Server
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import torch
from diffusers import StableVideoDiffusionPipeline
from diffusers.utils import load_image, export_to_video
import base64
import io
from PIL import Image

app = FastAPI()

pipeline = None

@app.on_event("startup")
async def load_model():
    global pipeline
    pipeline = StableVideoDiffusionPipeline.from_pretrained(
        "stabilityai/stable-video-diffusion-img2vid-xt",
        torch_dtype=torch.float16,
        variant="fp16"
    )
    pipeline.to("cuda")
    pipeline.enable_model_cpu_offload()

class VideoRequest(BaseModel):
    image_base64: str
    num_frames: int = 25
    fps: int = 6
    motion_bucket_id: int = 127
    noise_aug_strength: float = 0.02
    decode_chunk_size: int = 8

@app.post("/generate-video")
async def generate_video(request: VideoRequest):
    try:
        image_bytes = base64.b64decode(request.image_base64)
        image = Image.open(io.BytesIO(image_bytes))
        image = image.resize((1024, 576))

        generator = torch.manual_seed(42)
        frames = pipeline(
            image,
            decode_chunk_size=request.decode_chunk_size,
            generator=generator,
            motion_bucket_id=request.motion_bucket_id,
            noise_aug_strength=request.noise_aug_strength,
            num_frames=request.num_frames
        ).frames[0]

        video_path = f"/tmp/video_{int(time.time())}.mp4"
        export_to_video(frames, video_path, fps=request.fps)

        with open(video_path, "rb") as f:
            video_base64 = base64.b64encode(f.read()).decode()

        return {
            "video_base64": video_base64,
            "num_frames": len(frames),
            "fps": request.fps,
            "duration": len(frames) / request.fps
        }

    except Exception as e:
        raise HTTPException(500, str(e))

@app.get("/health")
async def health():
    return {"status": "healthy", "model": "svd-img2vid-xt"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8189)
```

#### Step 3: Create Systemd Service

```bash
sudo cat > /etc/systemd/system/svd-server.service << 'EOF'
[Unit]
Description=Stable Video Diffusion Server
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/opt/svd-server
Environment="PATH=/opt/svd-server/venv/bin"
ExecStart=/opt/svd-server/venv/bin/python server.py
Restart=on-failure
RestartSec=10s

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable svd-server
sudo systemctl start svd-server
```

#### Step 4: Test

```bash
# Test health
curl http://localhost:8189/health

# Generate video
curl -X POST http://localhost:8189/generate-video \
  -H "Content-Type: application/json" \
  -d '{
    "image_base64": "...",
    "num_frames": 25,
    "fps": 6
  }'
```

### AI Orchestrator Integration

**File:** `services/ai-orchestrator/src/adapters/video_gen_adapter.py`

```python
"""
Local Video Generation Provider
"""

import httpx
import base64
import time
from typing import Dict
from .base import BaseProvider

class LocalVideoProvider(BaseProvider):
    """
    Local Video Generation using Stable Video Diffusion
    """

    def __init__(self, config: Dict):
        super().__init__(config)
        self.name = "local-video-gen"
        self.provider_type = "local"
        self.priority = 120
        self.base_url = config.get("VIDEO_GEN_BASE_URL", "http://localhost:8189")
        self.enabled = config.get("VIDEO_GEN_ENABLED", True)
        self.timeout = 180

        self.cost_per_video = 0.01  # Electricity cost estimate

    async def generate_video(
        self,
        image_base64: str,
        num_frames: int = 25,
        fps: int = 6,
        motion_bucket_id: int = 127,
        **kwargs
    ) -> Dict:
        """Generate video from image"""

        if not self.enabled or not self.is_healthy():
            raise Exception(f"Provider {self.name} is not available")

        start_time = time.time()

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    f"{self.base_url}/generate-video",
                    json={
                        "image_base64": image_base64,
                        "num_frames": num_frames,
                        "fps": fps,
                        "motion_bucket_id": motion_bucket_id
                    }
                )
                response.raise_for_status()

            result = response.json()
            latency_ms = int((time.time() - start_time) * 1000)

            return {
                "video_base64": result["video_base64"],
                "provider": self.name,
                "model": "svd-img2vid-xt",
                "num_frames": result["num_frames"],
                "fps": result["fps"],
                "duration": result["duration"],
                "cost": self.cost_per_video,
                "latency_ms": latency_ms
            }

        except Exception as e:
            self.consecutive_failures += 1
            raise Exception(f"Video generation failed: {str(e)}")
```

### Configuration

```bash
# Local Video Generation
VIDEO_GEN_ENABLED=true
VIDEO_GEN_BASE_URL=http://localhost:8189
VIDEO_GEN_DEFAULT_FRAMES=25
VIDEO_GEN_DEFAULT_FPS=6
```

---

## 📊 Local Embeddings Engine

### Overview

Local embeddings enable semantic search, similarity matching, and intelligent ranking without sending data to third-party APIs.

### Recommended Models

#### BGE-Large-EN-v1.5 (Best Quality)
- Excellent for English text
- 1024-dimensional embeddings
- High performance on benchmarks

#### Nomic-Embed-Text (Best All-Around)
- Multi-lingual support
- 768-dimensional embeddings
- Smaller, faster
- Open-source license

### Hardware Requirements

```yaml
Minimum:
  GPU: 1× RTX 3060 (12GB) or CPU
  RAM: 16GB
  Performance: 1000 embeddings/sec

Recommended:
  GPU: 1× RTX 4080 (16GB)
  RAM: 32GB
  Performance: 5000+ embeddings/sec
```

### Installation

```bash
cd /opt
mkdir embedding-server
cd embedding-server

python3.11 -m venv venv
source venv/bin/activate

pip install sentence-transformers
pip install fastapi uvicorn
pip install torch
```

### Create Embedding Server

**File:** `/opt/embedding-server/server.py`

```python
"""
Local Embedding Generation Server
"""

from fastapi import FastAPI
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from typing import List
import torch

app = FastAPI()

model = None

@app.on_event("startup")
async def load_model():
    global model
    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = SentenceTransformer('BAAI/bge-large-en-v1.5', device=device)

class EmbedRequest(BaseModel):
    texts: List[str]
    normalize: bool = True

@app.post("/embed")
async def embed_texts(request: EmbedRequest):
    embeddings = model.encode(
        request.texts,
        normalize_embeddings=request.normalize,
        convert_to_numpy=True
    )

    return {
        "embeddings": embeddings.tolist(),
        "model": "bge-large-en-v1.5",
        "dimension": embeddings.shape[1]
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "model": "bge-large-en-v1.5"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8190)
```

---

## 💾 Vector Database Integration

### Recommended: Qdrant (Easiest) or Milvus (Most Powerful)

#### Option A: Qdrant (Recommended)

**Why Qdrant:**
- Easy to deploy
- Excellent performance
- Rich filtering capabilities
- Good documentation

**Installation:**

```bash
docker run -p 6333:6333 -p 6334:6334 \
  -v $(pwd)/qdrant_storage:/qdrant/storage \
  qdrant/qdrant
```

#### Option B: Milvus (Enterprise)

**Why Milvus:**
- Scales to billions of vectors
- Advanced indexing
- Cloud-native architecture

**Installation:**

```bash
wget https://github.com/milvus-io/milvus/releases/download/v2.3.0/milvus-standalone-docker-compose.yml -O docker-compose.yml
docker-compose up -d
```

### Integration Example

```python
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams

client = QdrantClient(host="localhost", port=6333)

client.create_collection(
    collection_name="campaigns",
    vectors_config=VectorParams(size=1024, distance=Distance.COSINE),
)

client.upsert(
    collection_name="campaigns",
    points=[
        {
            "id": campaign_id,
            "vector": embedding,
            "payload": {
                "name": campaign_name,
                "description": description,
                "created_at": timestamp
            }
        }
    ]
)

results = client.search(
    collection_name="campaigns",
    query_vector=query_embedding,
    limit=10
)
```

---

## ⚙️ Admin Panel Controls

### Local AI Settings Interface

Create comprehensive admin controls for managing local AI infrastructure:

**File:** `apps/admin/src/pages/settings/local-ai.tsx`

```typescript
import { useState, useEffect } from 'react';
import { Card, Toggle, Slider, Select, Button } from '@/components/ui';

export default function LocalAISettings() {
  const [settings, setSettings] = useState({
    // LLM Settings
    mixtral_enabled: true,
    mixtral_gpu_count: 4,
    mixtral_context_length: 32000,
    mixtral_temperature: 0.7,
    mixtral_top_p: 0.9,
    mixtral_max_tokens: 2000,

    // Image Generation
    image_gen_enabled: true,
    image_gen_backend: 'comfyui',
    image_gen_model: 'sdxl-base',
    image_gen_batch_size: 4,
    image_gen_steps: 20,
    image_gen_cfg_scale: 7.5,

    // Video Generation
    video_gen_enabled: false,
    video_gen_frames: 25,
    video_gen_fps: 6,

    // Embeddings
    embeddings_enabled: true,
    embeddings_model: 'bge-large-en',
    vector_db: 'qdrant',

    // LoRA Models
    lora_models: [],
    active_loras: []
  });

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">Local AI Configuration</h1>

      <Card>
        <h2 className="text-xl font-semibold mb-4">LLM Settings (Mixtral 8x22B)</h2>

        <div className="space-y-4">
          <Toggle
            label="Enable Local LLM"
            checked={settings.mixtral_enabled}
            onChange={(enabled) => setSettings({...settings, mixtral_enabled: enabled})}
          />

          <div>
            <label>GPU Count</label>
            <Slider
              min={1}
              max={8}
              value={settings.mixtral_gpu_count}
              onChange={(value) => setSettings({...settings, mixtral_gpu_count: value})}
            />
          </div>

          <div>
            <label>Context Length</label>
            <Select
              value={settings.mixtral_context_length}
              options={[
                { value: 8000, label: '8K tokens' },
                { value: 16000, label: '16K tokens' },
                { value: 32000, label: '32K tokens' }
              ]}
              onChange={(value) => setSettings({...settings, mixtral_context_length: value})}
            />
          </div>

          <div>
            <label>Temperature: {settings.mixtral_temperature}</label>
            <Slider
              min={0}
              max={2}
              step={0.1}
              value={settings.mixtral_temperature}
              onChange={(value) => setSettings({...settings, mixtral_temperature: value})}
            />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold mb-4">Image Generation</h2>

        <div className="space-y-4">
          <Toggle
            label="Enable Local Image Generation"
            checked={settings.image_gen_enabled}
            onChange={(enabled) => setSettings({...settings, image_gen_enabled: enabled})}
          />

          <div>
            <label>Backend</label>
            <Select
              value={settings.image_gen_backend}
              options={[
                { value: 'comfyui', label: 'ComfyUI' },
                { value: 'automatic1111', label: 'AUTOMATIC1111' }
              ]}
              onChange={(value) => setSettings({...settings, image_gen_backend: value})}
            />
          </div>

          <div>
            <label>Model</label>
            <Select
              value={settings.image_gen_model}
              options={[
                { value: 'sdxl-base', label: 'SDXL Base 1.0' },
                { value: 'flux-schnell', label: 'Flux.1 Schnell' },
                { value: 'flux-dev', label: 'Flux.1 Dev' }
              ]}
              onChange={(value) => setSettings({...settings, image_gen_model: value})}
            />
          </div>

          <div>
            <label>Batch Size</label>
            <Slider
              min={1}
              max={16}
              value={settings.image_gen_batch_size}
              onChange={(value) => setSettings({...settings, image_gen_batch_size: value})}
            />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold mb-4">Video Generation</h2>

        <div className="space-y-4">
          <Toggle
            label="Enable Local Video Generation"
            checked={settings.video_gen_enabled}
            onChange={(enabled) => setSettings({...settings, video_gen_enabled: enabled})}
          />

          <div>
            <label>Frame Count: {settings.video_gen_frames}</label>
            <Slider
              min={14}
              max={50}
              value={settings.video_gen_frames}
              onChange={(value) => setSettings({...settings, video_gen_frames: value})}
            />
          </div>

          <div>
            <label>FPS: {settings.video_gen_fps}</label>
            <Slider
              min={4}
              max={30}
              value={settings.video_gen_fps}
              onChange={(value) => setSettings({...settings, video_gen_fps: value})}
            />
          </div>
        </div>
      </Card>

      <Button onClick={saveSettings} size="lg">
        Save Configuration
      </Button>
    </div>
  );
}
```

---

## 🔄 AI Feature Migration to Local Mode

### Features to Migrate

All existing AI features must support local mode:

```typescript
// Feature migration matrix
const AI_FEATURES = {
  'campaign-generator': { provider: 'mixtral', priority: 130 },
  'copywriter': { provider: 'mixtral', priority: 130 },
  'trend-analyzer': { provider: 'mixtral', priority: 130 },
  'budget-copilot': { provider: 'mixtral', priority: 130 },
  'sop-generator': { provider: 'mixtral', priority: 130 },
  'creative-selector': { provider: 'mixtral', embeddings: 'local' },
  'quality-scorer': { provider: 'mixtral', embeddings: 'local' },
  'cultural-warnings': { provider: 'mixtral', priority: 130 },
  'transcreation': { provider: 'mixtral', priority: 130 },
  'translations': { provider: 'mixtral', priority: 130 },
  'image-generation': { provider: 'local-image', priority: 125 },
  'video-generation': { provider: 'local-video', priority: 120 },
  'semantic-search': { provider: 'local-embeddings', priority: 140 }
};
```

### Migration Implementation

Each feature needs to support the local provider:

```typescript
// Example: Campaign Generator
async function generateCampaign(requirements: CampaignRequirements) {
  const response = await fetch(`${AI_ORCHESTRATOR_URL}/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: buildCampaignPrompt(requirements),
      operation_type: 'campaign_generation',
      prefer_local: true,  // Use local AI by default
      max_tokens: 2000,
      temperature: 0.7
    })
  });

  return response.json();
}
```

---

**Blueprint Version:** 2.0 (COMPLETE LOCAL AI ECOSYSTEM)
**Target Platform Version:** 3.0.0
**Status:** Comprehensive Blueprint Ready
**Estimated Implementation Time:** 4-8 weeks
**Hardware Investment:** $10K-80K depending on scale
**Expected Savings:** $100K-500K annually
