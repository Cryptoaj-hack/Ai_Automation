from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    openai_api_key: str = ""
    claude_api_key: str = ""
    gemini_api_key: str = ""
    local_llm_url: str = "http://localhost:8081"
    redis_url: str = "redis://localhost:6379"

    class Config:
        env_file = ".env"
        case_sensitive = False

settings = Settings()
