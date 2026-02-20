from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuración desde variables de entorno y .env."""

    # RabbitMQ
    rabbitmq_url: str
    queue_name: str = "cola_facturas"

    # Mistral AI
    mistral_api_key: str
    mistral_model: str = "pixtral-12b-2409"
    mistral_reasoning_model: str = "mistral-small-latest"
    mistral_reasoning_enabled: bool = True
    mistral_timeout_seconds: int = 120
    mistral_max_retries: int = 2

    # Supabase
    supabase_url: str
    supabase_key: str

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()