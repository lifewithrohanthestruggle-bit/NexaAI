import httpx
from fastapi import APIRouter

from app.config import OLLAMA_BASE_URL, OLLAMA_TIMEOUT_SECONDS
from app.database import check_database


router = APIRouter(prefix="/api/v1", tags=["status"])


async def check_ollama() -> dict:
    try:
        async with httpx.AsyncClient(timeout=OLLAMA_TIMEOUT_SECONDS) as client:
            response = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            response.raise_for_status()
        models = [model["name"] for model in response.json().get("models", []) if model.get("name")]
        return {"status": "connected", "models": models}
    except (httpx.HTTPError, ValueError):
        return {"status": "unavailable", "models": []}


@router.get("/status")
async def system_status() -> dict:
    postgres, metrics = check_database()
    ollama = await check_ollama()
    return {
        "api": {"status": "connected"},
        "postgres": postgres,
        "ollama": ollama,
        "metrics": metrics,
    }
