from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import ai

app = FastAPI(
    title="AI Orchestrator",
    description="AI services for ad copy generation and optimization",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai.router)

@app.get("/")
async def health_check():
    return {"status": "ok", "service": "ai-orchestrator"}

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "ai-orchestrator"}
