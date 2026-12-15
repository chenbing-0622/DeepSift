from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    deepseek_api_key: str = Field(default="replace_with_your_deepseek_api_key")
    deepseek_base_url: str = Field(default="https://api.deepseek.com")
    deepseek_model: str = Field(default="deepseek-chat")
    frontend_origin: str = Field(default="http://localhost:3000")
    search_max_results: int = Field(default=4, ge=1, le=10)
    max_sources: int = Field(default=10, ge=3, le=30)
    page_content_limit: int = Field(default=7000, ge=1000, le=20000)
    request_timeout_seconds: int = Field(default=20, ge=5, le=60)

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()

