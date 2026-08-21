from pydantic_settings import BaseSettings
from pydantic import ConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./swipex.db"
    SECRET_KEY: str = "swipex-dev-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    # Comma-separated list of exact allowed origins, e.g.
    # "http://localhost:5173,https://swipex.vercel.app"
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    # Regex to additionally allow Vercel preview deployment URLs, e.g.
    # https://swipex-<hash>-<team>.vercel.app
    CORS_ORIGIN_REGEX: str = r"https://swipex.*\.vercel\.app"

    model_config = ConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
