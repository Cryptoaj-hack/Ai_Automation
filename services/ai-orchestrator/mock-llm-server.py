from fastapi import FastAPI
from pydantic import BaseModel
import uvicorn

app = FastAPI(title="Mock Local LLM Server")


class GenerateRequest(BaseModel):
    prompt: str
    temperature: float = 0.7
    max_tokens: int = 500


@app.post("/generate")
async def generate(request: GenerateRequest):
    response_text = f"[Mock LLM Response] Generated ad copy based on: '{request.prompt[:50]}...'"

    return {
        "text": response_text,
        "model": "mock-local-llm",
        "tokens_used": len(response_text.split())
    }


@app.get("/")
async def health():
    return {"status": "ok", "message": "Mock Local LLM Server running"}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8081)
