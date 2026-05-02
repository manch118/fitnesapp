import asyncio
import os
import json
import re
import uuid
import time
import secrets
from collections import defaultdict, deque
import requests as http_requests
from datetime import datetime
from pathlib import Path as FilePath

from fastapi import FastAPI, HTTPException, Query, Request, Path, Body, Depends
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from typing import Annotated

from backend_store import BackendStore, OnboardingPayload


# Валидация external_id — только буквы, цифры, дефис, подчёркивание (защита от SQL-инъекций)
_ExternalIdPattern = r"^[a-zA-Z0-9_-]+$"
ExternalId = Annotated[str, Field(min_length=1, max_length=128, pattern=_ExternalIdPattern)]

try:
    from apscheduler.schedulers.background import BackgroundScheduler
    from apscheduler.triggers.cron import CronTrigger
except ImportError:
    BackgroundScheduler = None
    CronTrigger = None

# OpenRouter API через requests
QWEN_API_KEY = os.getenv("QWEN_API_KEY")
ai_client = None
if QWEN_API_KEY:
    ai_client = {
        "api_key": QWEN_API_KEY,
        "base_url": "https://openrouter.ai/api/v1/chat/completions"
    }

# ═══════════════════════════════════════════════════════
# Проверка конфигурации TON при старте
# ═══════════════════════════════════════════════════════
_TON_WALLET = os.getenv("TON_WALLET_ADDRESS", "")
if not _TON_WALLET or _TON_WALLET.startswith("EQD000") or "ВАШ_АДРЕС" in _TON_WALLET:
    print("⚠️ [TON] ВНИМАНИЕ: TON_WALLET_ADDRESS не настроен! TON оплата не будет работать.")
    print("⚠️ [TON] Установите реальный адрес в .env: TON_WALLET_ADDRESS=EQD...")
else:
    print(f"✅ [TON] Кошелёк настроен: {_TON_WALLET[:10]}...{_TON_WALLET[-6:]}")

# Импортируем Telegram Bot для создания инвойсов
try:
    from aiogram import Bot
    from aiogram.types import LabeledPrice

    TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")
    telegram_bot = Bot(token=TELEGRAM_BOT_TOKEN) if TELEGRAM_BOT_TOKEN else None
except ImportError:
    telegram_bot = None
    LabeledPrice = None


BASE_DIR = FilePath(__file__).resolve().parent
store = BackendStore(BASE_DIR)

app = FastAPI(title="EathWM Mini App")


@app.middleware("http")
async def disable_cache(request: Request, call_next):
    response = await call_next(request)
    if request.url.path.startswith("/src/"):
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response


app.mount("/src", StaticFiles(directory=BASE_DIR / "src"), name="src")

_IMAGES_DIR = BASE_DIR / "images"
if _IMAGES_DIR.is_dir():
    app.mount("/images", StaticFiles(directory=_IMAGES_DIR), name="images")

# TON Connect manifest
_PUBLIC_DIR = BASE_DIR / "public"
if _PUBLIC_DIR.is_dir():
    app.mount("/public", StaticFiles(directory=_PUBLIC_DIR), name="public")

ACHIEVEMENT_IMAGE_EXT = (".png", ".jpg", ".jpeg", ".webp", ".gif")

TELEGRAM_WEBAPP_URL = os.getenv("TELEGRAM_WEBAPP_URL", "")


# ==================== Admin Key ====================
def _get_admin_key() -> str:
    """Получить admin ключ из env или сгенерировать безопасный.
    
    Если ADMIN_SECRET_KEY не задан — генерируем случайный 32-байтовый hex.
    В production ОБЯЗАТЕЛЬНО задайте ADMIN_SECRET_KEY в .env!
    """
    key = os.getenv("ADMIN_SECRET_KEY")
    if key:
        return key
    # Fallback: генерируем безопасный ключ (не для production!)
    import secrets
    secure_key = secrets.token_hex(32)
    print(f"⚠️ ADMIN_SECRET_KEY не задан в .env! Сгенерирован ключ: {secure_key}")
    print("⚠️ Установите ADMIN_SECRET_KEY в .env для стабильности между перезапусками!")
    return secure_key


_ADMIN_SECRET_KEY = _get_admin_key()


def _verify_admin_key(x_admin_key: str | None) -> None:
    """Проверить admin ключ. Raises HTTPException если неверный."""
    if not x_admin_key or not secrets.compare_digest(x_admin_key, _ADMIN_SECRET_KEY):
        raise HTTPException(status_code=403, detail="Invalid admin key")


# ==================== Rate Limiting ====================
class RateLimiter:
    """In-memory rate limiter с скользящим окном."""

    def __init__(self) -> None:
        # {key: deque(timestamps)}
        self._requests: defaultdict[str, deque[float]] = defaultdict(deque)

    def is_allowed(self, key: str, max_requests: int, window_seconds: float) -> bool:
        """Проверить, разрешён ли запрос для данного ключа."""
        now = time.monotonic()
        timestamps = self._requests[key]
        # Удаляю старые записи за пределами окна
        cutoff = now - window_seconds
        while timestamps and timestamps[0] < cutoff:
            timestamps.popleft()
        if len(timestamps) >= max_requests:
            return False
        timestamps.append(now)
        return True

    def cleanup(self) -> None:
        """Очистить устаревшие записи (для периодического вызова)."""
        now = time.monotonic()
        empty_keys = []
        for key, timestamps in self._requests.items():
            cutoff = now - 300  # 5 минут
            while timestamps and timestamps[0] < cutoff:
                timestamps.popleft()
            if not timestamps:
                empty_keys.append(key)
        for key in empty_keys:
            del self._requests[key]


_rate_limiter = RateLimiter()


def _check_rate_limit(key: str, max_requests: int, window_seconds: float, label: str) -> None:
    """Проверить rate limit и raise HTTPException если превышен."""
    if not _rate_limiter.is_allowed(key, max_requests, window_seconds):
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded for {label}. Try again later."
        )


# Rate-limit зависимости (используются через Depends)
def rate_limit_ai(request: Request) -> None:
    client = request.client.host if request.client else "unknown"
    _check_rate_limit(f"ai:{client}", max_requests=10, window_seconds=60, label="ai_requests")


def rate_limit_premium(request: Request) -> None:
    client = request.client.host if request.client else "unknown"
    _check_rate_limit(f"premium:{client}", max_requests=5, window_seconds=60, label="premium_activate")


def rate_limit_default(request: Request) -> None:
    client = request.client.host if request.client else "unknown"
    _check_rate_limit(f"default:{client}", max_requests=60, window_seconds=60, label="api")


# ==================== Модели запросов ====================
class BootstrapResponse(BaseModel):
    user: dict | None
    recipes: list[dict]
    foods: list[dict]
    quests: list[dict]


class OnboardingRequest(BaseModel):
    external_id: ExternalId
    telegram_username: str = ""
    telegram_first_name: str = ""
    nickname: str = Field(min_length=1, max_length=40)
    age: int = Field(ge=13, le=100)
    height: float = Field(ge=100, le=260)
    weight: float = Field(ge=25, le=350)
    gender: str = Field(pattern="^(M|F)$")
    goal: str = Field(pattern="^(lose|maintain|gain)$")
    activity: float = Field(ge=1.0, le=3.0)
    target_weight: float = Field(ge=25, le=350)


class UserMutationRequest(BaseModel):
    external_id: ExternalId


class MealCreateRequest(UserMutationRequest):
    food_id: str = Field(min_length=1)
    category: str = Field(pattern="^(breakfast|lunch|dinner|snack)$")
    quantity: float = Field(gt=0, le=10)


class AiMealCreateRequest(UserMutationRequest):
    name: str = Field(min_length=1)
    calories: int = Field(gt=0)
    protein: float = Field(ge=0)
    fats: float = Field(ge=0)
    carbs: float = Field(ge=0)
    meal_type: str = Field(pattern="^(breakfast|lunch|dinner|snack)$")
    quantity: float = Field(gt=0, le=10, default=1.0)
    image_url: str | None = None  # URL загруженного изображения


class StatsPeriodRequest(UserMutationRequest):
    period: str = Field(pattern="^(week|month|year)$")


class WaterCreateRequest(UserMutationRequest):
    amount_ml: int = Field(gt=0, le=5000)


class WeightCreateRequest(UserMutationRequest):
    weight: float = Field(gt=0, le=350)


class MeasurementCreateRequest(UserMutationRequest):
    chest: float | None = Field(default=None, ge=0, le=200)
    waist: float | None = Field(default=None, ge=0, le=200)
    hips: float | None = Field(default=None, ge=0, le=200)
    thigh: float | None = Field(default=None, ge=0, le=150)
    arm: float | None = Field(default=None, ge=0, le=100)


class MeasurementDeleteRequest(UserMutationRequest):
    measurement_id: int = Field(gt=0)


class MeasurementUpdateRequest(UserMutationRequest):
    measurement_id: int = Field(gt=0)
    chest: float | None = Field(default=None, ge=0, le=200)
    waist: float | None = Field(default=None, ge=0, le=200)
    hips: float | None = Field(default=None, ge=0, le=200)
    thigh: float | None = Field(default=None, ge=0, le=150)
    arm: float | None = Field(default=None, ge=0, le=100)


class ProfileUpdateRequest(BaseModel):
    external_id: str | None = Field(default=None, pattern=_ExternalIdPattern, max_length=128)
    weight: float | None = None
    target_weight: float | None = None
    height: float | None = None
    age: int | None = None
    gender: str | None = None
    goal: str | None = None
    activity: float | None = None
    daily_calories: int | None = None


class PrivacyUpdateRequest(BaseModel):
    external_id: str | None = Field(default=None, pattern=_ExternalIdPattern, max_length=128)
    in_rating: bool


@app.get("/")
def index() -> FileResponse:
    return FileResponse(BASE_DIR / "index.html")


@app.get("/earn")
async def earn() -> FileResponse:
    return FileResponse(str(BASE_DIR / "earn.html"), media_type="text/html")


@app.get("/earn.html")
async def earn_html() -> FileResponse:
    return FileResponse(str(BASE_DIR / "earn.html"), media_type="text/html")


@app.get("/profile")
async def profile() -> FileResponse:
    return FileResponse(str(BASE_DIR / "profile.html"), media_type="text/html")


@app.get("/profile.html")
async def profile_html() -> FileResponse:
    return FileResponse(str(BASE_DIR / "profile.html"), media_type="text/html")


@app.get("/terms")
def terms() -> FileResponse:
    return FileResponse(BASE_DIR / "terms.html", media_type="text/html")


@app.get("/terms.html")
def terms_html() -> FileResponse:
    return FileResponse(BASE_DIR / "terms.html", media_type="text/html")


@app.get("/privacy")
def privacy() -> FileResponse:
    return FileResponse(BASE_DIR / "terms.html", media_type="text/html")


@app.get("/privacy.html")
def privacy_html() -> FileResponse:
    return FileResponse(BASE_DIR / "terms.html", media_type="text/html")


@app.get("/premium")
async def premium() -> FileResponse:
    return FileResponse(str(BASE_DIR / "premium.html"), media_type="text/html")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/bootstrap", response_model=BootstrapResponse)
async def api_bootstrap(external_id: ExternalId = Query(min_length=1)) -> BootstrapResponse:
    payload = await asyncio.to_thread(store.get_bootstrap, external_id)
    return BootstrapResponse(**payload)


@app.get("/api/users/{external_id}")
async def api_get_user(external_id: ExternalId = Path(min_length=1, max_length=128, pattern=_ExternalIdPattern)) -> dict:
    user = await asyncio.to_thread(store.get_user_snapshot, external_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@app.post("/api/onboarding")
async def api_onboarding(request: OnboardingRequest, _rate: None = Depends(rate_limit_default)) -> dict:
    return await asyncio.to_thread(
        store.upsert_onboarding,
        OnboardingPayload(
            external_id=request.external_id,
            telegram_username=request.telegram_username,
            telegram_first_name=request.telegram_first_name,
            nickname=request.nickname,
            age=request.age,
            height=request.height,
            weight=request.weight,
            gender=request.gender,
            goal=request.goal,
            activity=request.activity,
            target_weight=request.target_weight,
        ),
    )


@app.post("/api/users/complete-intro")
async def api_complete_intro(request: UserMutationRequest) -> dict:
    user = await asyncio.to_thread(store.get_user_snapshot, request.external_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return await asyncio.to_thread(store.complete_intro, request.external_id)


@app.post("/api/meals")
async def api_add_meal(request: MealCreateRequest) -> dict:
    try:
        result = await asyncio.to_thread(
            store.add_meal,
            request.external_id,
            request.food_id,
            request.category,
            request.quantity,
        )
        # Обновляем стрик после добавления еды
        coins_earned = result.get("coins_earned", 0)
        reason = result.get("reason", "")
        await asyncio.to_thread(store.update_streak_history, request.external_id, completed=True)
        if coins_earned > 0:
            result["coins_earned"] = coins_earned
            result["reason"] = reason
        return result
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@app.post("/api/meals/ai")
async def api_add_ai_meal(request: AiMealCreateRequest) -> dict:
    """Добавить блюдо из AI-распознавания с кастомными данными."""
    try:
        custom_food = {
            "name": request.name,
            "calories": request.calories,
            "protein": request.protein,
            "fats": request.fats,
            "carbs": request.carbs,
        }
        return await asyncio.to_thread(
            store.add_meal,
            request.external_id,
            f"ai-{int(datetime.now().timestamp() * 1000)}",
            request.meal_type,
            request.quantity,
            custom_food,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/stats")
async def api_get_stats(request: StatsPeriodRequest) -> dict:
    """Получить статистику за период (week/month/year)."""
    try:
        return await asyncio.to_thread(store.get_stats, request.external_id, request.period)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.delete("/api/meals/{meal_id}")
async def api_delete_meal(meal_id: str, external_id: ExternalId = Query(min_length=1)) -> dict:
    try:
        return await asyncio.to_thread(store.delete_meal, external_id, meal_id)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


class MealUpdateRequest(BaseModel):
    weight: int = Field(gt=0, le=10000)
    calories: int = Field(gt=0)
    protein: float = Field(ge=0)
    fats: float = Field(ge=0)
    carbs: float = Field(ge=0)


@app.put("/api/meals/{meal_id}")
async def api_update_meal(meal_id: str, request: MealUpdateRequest, external_id: ExternalId = Query(min_length=1)) -> dict:
    try:
        return await asyncio.to_thread(
            store.update_meal,
            external_id,
            meal_id,
            request.weight,
            request.calories,
            request.protein,
            request.fats,
            request.carbs,
        )
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@app.post("/api/water")
async def api_add_water(request: WaterCreateRequest) -> dict:
    result = await asyncio.to_thread(store.add_water, request.external_id, request.amount_ml)
    # Обновляем стрик после добавления воды
    coins_earned = result.get("coins_earned", 0)
    reason = result.get("reason", "")
    await asyncio.to_thread(store.update_streak_history, request.external_id, completed=True)
    if coins_earned > 0:
        result["coins_earned"] = coins_earned
        result["reason"] = reason
    return result


@app.delete("/api/water")
async def api_remove_water(request: UserMutationRequest) -> dict:
    return await asyncio.to_thread(store.remove_water, request.external_id)


@app.post("/api/quests/{quest_id}/toggle")
async def api_toggle_quest(quest_id: str, request: UserMutationRequest) -> dict:
    try:
        result = await asyncio.to_thread(store.toggle_quest, request.external_id, quest_id)
        # Обновляем стрик после выполнения квеста
        coins_earned = result.get("coins_earned", 0)
        reason = result.get("reason", "")
        await asyncio.to_thread(store.update_streak_history, request.external_id, completed=True)
        # Восстанавливаем информацию о монетах
        if coins_earned > 0:
            result["coins_earned"] = coins_earned
            result["reason"] = reason
        return result
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@app.post("/api/favorites/{recipe_id}")
async def api_add_favorite(recipe_id: str, request: UserMutationRequest) -> dict:
    return await asyncio.to_thread(store.add_favorite, request.external_id, recipe_id)


@app.delete("/api/favorites/{recipe_id}")
async def api_remove_favorite(recipe_id: str, external_id: ExternalId = Query(min_length=1)) -> dict:
    return await asyncio.to_thread(store.remove_favorite, external_id, recipe_id)


@app.post("/api/weights")
async def api_add_weight(request: WeightCreateRequest) -> dict:
    result = await asyncio.to_thread(store.add_weight, request.external_id, request.weight)
    coins_earned = result.get("coins_earned", 0)
    reason = result.get("reason", "")
    if coins_earned > 0:
        result["coins_earned"] = coins_earned
        result["reason"] = reason
    return result


@app.get("/api/weights")
async def api_get_weight_history(external_id: ExternalId = Query(min_length=1)) -> dict:
    """Получить историю взвешиваний."""
    history = await asyncio.to_thread(store.get_weight_history, external_id)
    return {"history": history}


@app.post("/api/measurements")
async def api_add_measurement(request: MeasurementCreateRequest) -> dict:
    """Добавить запись о замерах тела."""
    return await asyncio.to_thread(
        store.add_measurement,
        request.external_id,
        request.chest,
        request.waist,
        request.hips,
        request.thigh,
        request.arm,
    )


@app.get("/api/measurements")
async def api_get_measurements(external_id: ExternalId = Query(min_length=1)) -> dict:
    """Получить историю замеров тела."""
    measurements = await asyncio.to_thread(store.get_measurements, external_id)
    return {"measurements": measurements}


@app.delete("/api/measurements")
async def api_delete_measurement(request: MeasurementDeleteRequest) -> dict:
    """Удалить запись о замерах."""
    return await asyncio.to_thread(store.delete_measurement, request.external_id, request.measurement_id)


@app.put("/api/measurements")
async def api_update_measurement(request: MeasurementUpdateRequest) -> dict:
    """Обновить запись о замерах."""
    return await asyncio.to_thread(
        store.update_measurement,
        request.external_id,
        request.measurement_id,
        request.chest,
        request.waist,
        request.hips,
        request.thigh,
        request.arm,
    )


@app.get("/api/recipes")
async def api_recipes() -> list[dict]:
    return await asyncio.to_thread(store.list_recipes)


@app.get("/api/foods")
async def api_foods(search: str = Query(default="")) -> list[dict]:
    return await asyncio.to_thread(store.list_foods, search)


@app.get("/api/quests")
async def api_quests() -> list[dict]:
    return await asyncio.to_thread(store.list_quests)


@app.get("/api/spin/can")
async def api_can_spin(external_id: ExternalId = Query(min_length=1)) -> dict:
    return {"can_spin": await asyncio.to_thread(store.can_spin, external_id)}


@app.post("/api/quests/check")
async def api_check_quests(request: UserMutationRequest) -> dict:
    result = await asyncio.to_thread(store.check_auto_quests, request.external_id)
    if result is None:
        user = await asyncio.to_thread(store.get_user_snapshot, request.external_id)
        if user is None:
            raise HTTPException(status_code=404, detail="User not found")
        return user
    return result


@app.get("/api/achievements")
async def api_achievements() -> list[dict]:
    return await asyncio.to_thread(store.list_achievements)


@app.get("/api/achievements/{achievement_id}/image")
def api_achievement_image(achievement_id: str) -> FileResponse:
    """Картинка: сначала images/achievements/{id}, затем images/{id}."""
    if not achievement_id or achievement_id.strip() != achievement_id:
        raise HTTPException(status_code=400, detail="Invalid id")
    if "/" in achievement_id or "\\" in achievement_id or ".." in achievement_id:
        raise HTTPException(status_code=400, detail="Invalid id")
    candidates = [
        BASE_DIR / "images" / "achievements",
        BASE_DIR / "images",
    ]
    for folder in candidates:
        for ext in ACHIEVEMENT_IMAGE_EXT:
            path = folder / f"{achievement_id}{ext}"
            if path.is_file():
                return FileResponse(path)
    raise HTTPException(status_code=404, detail="Image not found")


class DebugUnlockAchievementRequest(BaseModel):
    external_id: ExternalId
    achievement_id: str = Field(min_length=1)


@app.post("/api/achievements/debug-unlock")
async def api_debug_unlock_achievement(
    request: DebugUnlockAchievementRequest,
    x_admin_key: str | None = None,
) -> dict:
    """Тест/отладка: открыть достижение и начислить EatCoins. Нужен X-Admin-Key."""
    _verify_admin_key(x_admin_key)
    try:
        return await asyncio.to_thread(
            store.debug_unlock_achievement, request.external_id, request.achievement_id
        )
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@app.get("/api/users/{external_id}/achievements")
async def api_user_achievements(external_id: ExternalId = Path(min_length=1, max_length=128, pattern=_ExternalIdPattern)) -> dict:
    user = await asyncio.to_thread(store.get_user_snapshot, external_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "external_id": external_id,
        "achievements": user["achievements"],
        "achievementCount": user["achievementCount"],
    }


class UserCalculateRequest(BaseModel):
    external_id: ExternalId
    age: int = Field(ge=13, le=100)
    height: float = Field(ge=100, le=260)
    weight: float = Field(ge=25, le=350)
    gender: str = Field(pattern="^(M|F)$")
    goal: str = Field(pattern="^(lose|maintain|gain)$")
    activity: float = Field(ge=1.0, le=3.0)


@app.post("/api/users/calculate")
async def api_users_calculate(request: UserCalculateRequest) -> dict:
    try:
        return await asyncio.to_thread(
            store.recalculate_user_nutrition,
            request.external_id,
            request.age,
            request.height,
            request.weight,
            request.gender,
            request.goal,
            request.activity,
        )
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


class ParseMealRequest(BaseModel):
    external_id: ExternalId
    text: str = Field(min_length=1)


class ImageUploadRequest(BaseModel):
    external_id: ExternalId
    image_base64: str = Field(min_length=1)


class ProgressAnalysisRequest(BaseModel):
    external_id: ExternalId


class ParseFoodRequest(BaseModel):
    external_id: ExternalId
    text: str = Field(min_length=1)


@app.post("/api/ai/parse-food")
async def api_ai_parse_food(request: ParseFoodRequest, _rate: None = Depends(rate_limit_ai)) -> dict:
    """AI-распознавание еды по тексту: определение КБЖУ."""
    if not ai_client:
        return {
            "error": "AI client not available",
            "name": request.text,
            "calories": 0,
            "protein": 0,
            "fats": 0,
            "carbs": 0,
        }
    
    try:
        result = await asyncio.to_thread(store.parse_food_ai, request.external_id, request.text)
        return result
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@app.post("/api/ai/analyze-image")
async def api_ai_analyze_image(request: ImageUploadRequest, _rate: None = Depends(rate_limit_ai)) -> dict:
    """Анализ фотографии еды: определение КБЖУ по изображению."""
    return await asyncio.to_thread(store.analyze_image_ai, request.external_id, request.image_base64)


@app.post("/api/ai/analyze-progress")
async def api_ai_analyze_progress(request: ProgressAnalysisRequest, _rate: None = Depends(rate_limit_ai)) -> dict:
    """ИИ аналитика прогресса пользователя по весу и питанию."""
    return await asyncio.to_thread(store.analyze_progress_ai, request.external_id)


class WeightForecastRequest(BaseModel):
    external_id: ExternalId


@app.post("/api/ai/weight-forecast")
async def api_ai_weight_forecast(request: WeightForecastRequest, _rate: None = Depends(rate_limit_ai)) -> dict:
    try:
        return await asyncio.to_thread(store.forecast_weight_goal, request.external_id)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


class PremiumActivateRequest(BaseModel):
    external_id: ExternalId
    days: int = Field(gt=0)
    payment_method: str | None = None  # "ton" или "stars"
    transaction_hash: str | None = None  # Хеш транзакции для TON


class ReferralApplyRequest(BaseModel):
    referrer_id: str = Field(min_length=1)
    referred_id: str = Field(min_length=1)


@app.get("/api/premium/status")
async def api_premium_status(external_id: ExternalId = Query(min_length=1)) -> dict:
    try:
        return await asyncio.to_thread(store.get_premium_status, external_id)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@app.post("/api/premium/activate")
async def api_premium_activate(request: PremiumActivateRequest, _rate: None = Depends(rate_limit_premium)) -> dict:
    try:
        # === TON оплата: верификация транзакции ===
        if request.payment_method == "ton":
            # 1. Проверяем что transaction_hash не пустой
            if not request.transaction_hash:
                raise HTTPException(status_code=400, detail="transaction_hash_required")

            # 2. Определяем ожидаемую сумму
            if request.days == 30:
                expected_amount = 1.0
            elif request.days == 365:
                expected_amount = 9.0
            elif request.days == 90:
                expected_amount = 2.5  # 3 месяца
            elif request.days == 180:
                expected_amount = 4.5  # 6 месяцев
            else:
                expected_amount = 1.0  # По умолчанию 1 TON за месяц

            # 3. Получаем адрес кошелька
            ton_address = os.getenv("TON_WALLET_ADDRESS", "")
            if not ton_address or ton_address.startswith("EQD000"):
                raise HTTPException(status_code=500, detail="ton_wallet_not_configured")

            # 4. Верифицируем транзакцию через TON API
            verified = await asyncio.to_thread(
                store.verify_ton_transaction,
                request.transaction_hash,
                expected_amount,
                ton_address
            )
            if not verified:
                raise HTTPException(status_code=400, detail="transaction_not_verified")

            # 5. Записываем платёж (INSERT OR IGNORE + UNIQUE constraint — атомарная защита от race condition)
            payment_id = str(uuid.uuid4())
            now_iso = datetime.now().isoformat()

            with store._connect() as conn:
                conn.execute(
                    "INSERT OR IGNORE INTO payments (id, external_id, payment_method, transaction_hash, amount, days, status, created_at) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (payment_id, request.external_id, "ton", request.transaction_hash, expected_amount, request.days, "success", now_iso)
                )
                cursor = conn.execute(
                    "SELECT id FROM payments WHERE transaction_hash = ?",
                    (request.transaction_hash,)
                )
                if cursor.fetchone() is None:
                    raise HTTPException(status_code=400, detail="transaction_already_used")

            print(f"✅ TON payment recorded: {payment_id[:8]}... hash={request.transaction_hash[:16]}... amount={expected_amount} TON")

        # Логируем оплату если есть информация о методе оплаты
        if request.payment_method:
            payment_info = {
                "method": request.payment_method,
                "transaction_hash": request.transaction_hash,
                "timestamp": datetime.now().isoformat()
            }
            print(f"✅ Premium activation via {request.payment_method}: {payment_info}")

        return await asyncio.to_thread(store.activate_premium, request.external_id, request.days)
    except HTTPException:
        raise
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@app.get("/api/premium/ton-address")
async def api_premium_ton_address() -> dict:
    """Получить адрес кошелька для TON оплаты."""
    # Адрес из .env или заглушка
    ton_address = os.getenv("TON_WALLET_ADDRESS", "EQD...ВАШ_АДРЕС_КОШЕЛЬКА")
    return {"address": ton_address}


@app.get("/api/referral/link")
async def api_referral_link(external_id: ExternalId = Query(min_length=1)) -> dict:
    return {"link": await asyncio.to_thread(store.get_referral_link, external_id)}


@app.post("/api/referral/apply")
async def api_referral_apply(request: ReferralApplyRequest) -> dict:
    try:
        result = await asyncio.to_thread(store.apply_referral, request.referrer_id, request.referred_id)
        # bonus_granted уже добавлен в результат методом apply_referral
        return result
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


class SuggestRecipesRequest(BaseModel):
    external_id: ExternalId
    products: str
    meal_type: str = "any"


class PromoActivateRequest(BaseModel):
    external_id: ExternalId
    code: str = Field(min_length=1)


class PromoCreateRequest(BaseModel):
    code: str = Field(min_length=1)
    reward_type: str = Field(pattern="^(premium_days|coins|both)$")
    reward_value: int = Field(gt=0)
    max_uses: int = Field(gt=0)
    expires_at: str | None = None


@app.post("/api/ai/suggest-recipes")
async def api_suggest_recipes(request: SuggestRecipesRequest, _rate: None = Depends(rate_limit_ai)) -> dict:
    """Suggest recipes based on available products."""
    if not ai_client:
        return {
            "recipes": [
                {
                    "name": "Омлет с овощами",
                    "emoji": "🍳",
                    "calories": 250,
                    "protein": 15,
                    "fats": 18,
                    "carbs": 8,
                    "ingredients": ["Яйца: 3 шт", "Помидоры: 100 г", "Масло сливочное: 10 г", "Соль: по вкусу"],
                    "steps": [
                        "Взбейте яйца с щепоткой соли в миске до однородной массы.",
                        "Разогрейте сковороду на среднем огне, растопите сливочное масло.",
                        "Вылейте яичную смесь на сковороду, добавьте нарезанные помидоры.",
                        "Жарьте 5-7 минут на медленном огне под крышкой, пока омлет не схватится."
                    ],
                    "time_minutes": 15,
                    "category": "breakfast",
                },
                {
                    "name": "Салат с курицей",
                    "emoji": "🥗",
                    "calories": 320,
                    "protein": 25,
                    "fats": 20,
                    "carbs": 10,
                    "ingredients": ["Куриное филе: 200 г", "Огурцы: 150 г", "Помидоры: 100 г", "Оливковое масло: 1 ст.л."],
                    "steps": [
                        "Отварите куриное филе в подсоленной воде до готовности (около 20 минут), остудите и нарежьте кубиками.",
                        "Нарежьте огурцы и помидоры средними кусочками.",
                        "Смешайте курицу с овощами в большой миске, заправьте оливковым маслом и посолите по вкусу."
                    ],
                    "time_minutes": 25,
                    "category": "lunch",
                },
                {
                    "name": "Творог с фруктами",
                    "emoji": "🍓",
                    "calories": 180,
                    "protein": 18,
                    "fats": 5,
                    "carbs": 15,
                    "ingredients": ["Творог 5%: 150 г", "Яблоко: 1 шт", "Мёд: 1 ч.л."],
                    "steps": [
                        "Выложите творог в глубокую тарелку.",
                        "Нарежьте яблоко тонкими дольками и выложите сверху на творог.",
                        "Полейте мёдом и перемешайте перед подачей."
                    ],
                    "time_minutes": 5,
                    "category": "snack",
                },
            ]
        }

    meal_type_map = {
        "breakfast": "завтрак",
        "lunch": "обед",
        "dinner": "ужин",
        "snack": "перекус",
        "any": "любое блюдо",
    }
    meal_type_ru = meal_type_map.get(request.meal_type, "любое блюдо")

    if not ai_client:
        return {"error": "AI не настроен. Проверьте QWEN_API_KEY"}

    try:
        response = http_requests.post(
            ai_client["base_url"],
            headers={
                "Authorization": f"Bearer {ai_client['api_key']}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:8000",
                "X-Title": "EathWM"
            },
            json={
                "model": "qwen/qwen-2.5-72b-instruct",
                "messages": [
                    {
                        "role": "system",
                        "content": "You are a chef. Respond ONLY with a JSON array, no markdown, no explanations."
                    },
                    {
                        "role": "user",
                        "content": f"""User wants to cook {meal_type_ru}.
They have these products: {request.products}.
Create 1-3 recipes.

IMPORTANT RULES:
1. Each recipe name must be in Russian
2. Each ingredient MUST include quantity (e.g., "Сыр твёрдый: 150 г", "Яйца: 3 шт")
3. Steps should be detailed (15-30 words each, describe the process clearly)
4. Return ONLY valid JSON array

Reply in this EXACT format:
[
  {{
    "name": "Russian dish name",
    "emoji": "one emoji character",
    "calories": 350,
    "protein": 25,
    "fats": 15,
    "carbs": 30,
    "time_minutes": 20,
    "category": "lunch",
    "ingredients": ["Сыр твёрдый: 150 г", "Яйца: 3 шт", "Масло: 1 ст.л."],
    "steps": ["Натрите сыр на крупной тёрке. Выложите тонким слоем на противень, застеленный пергаментной бумагой.", "Запекайте в разогретой до 180°C духовке 7-10 минут, пока сыр не расплавится и не приобретёт золотистый цвет."]
  }}
]"""
                    }
                ],
                "max_tokens": 2000,
                "temperature": 0.7
            },
            timeout=30
        )
        
        response.raise_for_status()
        data = response.json()

        if "error" in data:
            return {"error": f"OpenRouter error: {data['error']}"}

        # Получаем текст ответа и сразу заменяем эмодзи
        ai_text = data["choices"][0]["message"]["content"]
        # Заменяем все эмодзи на пробелы для совместимости
        import re as re_module
        ai_text = re_module.sub(r'[\U00010000-\U0010ffff]', '', ai_text)
        
        ai_text = re.sub(r"```json\s*|\s*```", "", ai_text).strip()

        # Если ответ начинается с HTML - это ошибка
        if ai_text.startswith("<!DOCTYPE") or ai_text.startswith("<html"):
            return {"error": "AI сервис вернул ошибку. Попробуйте позже."}

        recipes = json.loads(ai_text)

        if not isinstance(recipes, list):
            return {"error": "AI вернул некорректный формат"}
        
        # Убеждаемся, что все эмодзи в рецептах заменены на текст
        for recipe in recipes:
            if "emoji" in recipe:
                recipe["emoji"] = "DISH"  # Текст вместо эмодзи
        
        return {"recipes": recipes}
    except http_requests.RequestException as e:
        return {"error": f"Ошибка соединения с AI: {str(e)}"}
    except json.JSONDecodeError as e:
        return {"error": f"Ошибка парсинга JSON: {str(e)}"}
    except Exception as e:
        error_msg = str(e)
        print(f"[AI] Error: {error_msg}")
        if "api_key" in error_msg.lower() or "auth" in error_msg.lower():
            return {"error": "AI сервис недоступен. Проверьте API ключ."}
        return {"error": f"Ошибка AI: {error_msg}"}


class AdaptRecipeRequest(BaseModel):
    external_id: ExternalId
    recipe: dict
    adaptation: str


@app.post("/api/ai/adapt-recipe")
async def api_adapt_recipe(request: AdaptRecipeRequest, _rate: None = Depends(rate_limit_ai)) -> dict:
    """Адаптировать рецепт через AI Chef."""
    if not ai_client:
        # Fallback: просто возвращаем тот же рецепт с небольшим изменением калорий
        recipe = request.recipe.copy()
        if "увеличь калории" in request.adaptation:
            recipe["calories"] = int(recipe.get("calories", 0) * 1.3)
        elif "уменьши калории" in request.adaptation:
            recipe["calories"] = int(recipe.get("calories", 0) * 0.7)
        elif "больше белка" in request.adaptation:
            recipe["protein"] = int(recipe.get("protein", 0) * 1.3)
        elif "меньше жиры" in request.adaptation:
            recipe["fats"] = int(recipe.get("fats", 0) * 0.7)
        return {"recipe": recipe}

    try:
        response = http_requests.post(
            ai_client["base_url"],
            headers={
                "Authorization": f"Bearer {ai_client['api_key']}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:8000",
                "X-Title": "EathWM"
            },
            json={
                "model": "qwen/qwen-2.5-72b-instruct",
                "messages": [
                    {
                        "role": "system",
                        "content": "You are a chef. Respond ONLY with a JSON object, no markdown, no explanations."
                    },
                    {
                        "role": "user",
                        "content": f"""Adapt this recipe: "{request.recipe['name']}"
Original: {json.dumps(request.recipe, ensure_ascii=False)}

Task: {request.adaptation}

IMPORTANT RULES:
1. Keep the same dish concept but adjust ingredients/quantities
2. Each ingredient should include quantity (e.g., "Сыр твёрдый: 150 г")
3. Steps should be detailed (15-30 words each)
4. Return ONLY valid JSON object

Reply in this EXACT format:
{{
  "name": "Russian dish name",
  "calories": 350,
  "protein": 25,
  "fats": 15,
  "carbs": 30,
  "time_minutes": 20,
  "category": "lunch",
  "ingredients": ["ingredient: quantity", "ingredient2: quantity"],
  "steps": ["detailed step 1", "detailed step 2"]
}}"""
                    }
                ],
                "max_tokens": 2000,
                "temperature": 0.7
            },
            timeout=30
        )

        response.raise_for_status()
        data = response.json()

        if "error" in data:
            return {"error": f"OpenRouter error: {data['error']}"}

        ai_text = data["choices"][0]["message"]["content"]
        ai_text = re.sub(r"```json\s*|\s*```", "", ai_text).strip()

        if ai_text.startswith("<!DOCTYPE") or ai_text.startswith("<html"):
            return {"error": "AI сервис вернул ошибку. Попробуйте позже."}

        adapted = json.loads(ai_text)
        return {"recipe": adapted}
    except http_requests.RequestException as e:
        return {"error": f"Ошибка соединения с AI: {str(e)}"}
    except json.JSONDecodeError as e:
        return {"error": f"Ошибка парсинга JSON: {str(e)}"}
    except Exception as e:
        return {"error": f"Ошибка AI: {str(e)}"}


@app.post("/api/promo/activate")
async def api_promo_activate(request: PromoActivateRequest) -> dict:
    """Активировать промокод для пользователя."""
    try:
        return await asyncio.to_thread(store.activate_promo, request.external_id, request.code)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/promo/create")
async def api_promo_create(
    request: PromoCreateRequest, x_admin_key: str | None = None
) -> dict:
    """Создать промокод (только для админа)."""
    _verify_admin_key(x_admin_key)

    try:
        return await asyncio.to_thread(
            store.create_promo,
            code=request.code,
            reward_type=request.reward_type,
            reward_value=request.reward_value,
            max_uses=request.max_uses,
            expires_at=request.expires_at,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


class WalletRequest(BaseModel):
    external_id: ExternalId
    wallet_address: str = Field(min_length=1)


@app.post("/api/wallet/connect")
async def api_wallet_connect(request: WalletRequest) -> dict:
    """Подключить TON Wallet пользователя."""
    return await asyncio.to_thread(store.save_wallet, request.external_id, request.wallet_address)


@app.get("/tonconnect-manifest.json")
def tonconnect_manifest() -> JSONResponse:
    """Вернуть манифест для TON Connect."""
    webapp_url = os.getenv("TELEGRAM_WEBAPP_URL", "https://example.com")
    manifest = {
        "url": webapp_url,
        "name": "EathWM",
        "iconUrl": f"{webapp_url}/src/icon.png",
    }
    return JSONResponse(content=manifest)


class AddFriendRequest(BaseModel):
    external_id: ExternalId
    friend_id: str = Field(min_length=1)


@app.get("/api/friends")
async def api_get_friends(external_id: ExternalId = Query(min_length=1)) -> dict:
    """Получить список друзей и событий."""
    return await asyncio.to_thread(store.get_friends, external_id)


@app.get("/api/friends/search")
async def api_search_friend(
    username: str = Query(min_length=1), external_id: ExternalId = Query(min_length=1)
) -> dict:
    """Найти пользователя по nickname."""
    user = await asyncio.to_thread(store.search_user, username)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    return user


@app.post("/api/friends/add")
async def api_add_friend(request: AddFriendRequest) -> dict:
    """Добавить друга."""
    try:
        return await asyncio.to_thread(store.add_friend, request.external_id, request.friend_id)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


class ShopBuyRequest(BaseModel):
    external_id: ExternalId
    item_id: str = Field(min_length=1)


@app.get("/api/shop/items")
async def api_shop_items() -> dict:
    """Получить список товаров магазина."""
    from backend_store import ITEMS

    return {"items": ITEMS}


@app.post("/api/shop/buy")
async def api_shop_buy(request: ShopBuyRequest) -> dict:
    """Купить товар за монеты."""
    try:
        print(f"[shop/buy] external_id={request.external_id}, item_id={request.item_id}")
        result = await asyncio.to_thread(store.buy_item, request.external_id, request.item_id)
        print(f"[shop/buy] Успех, keys: {list(result.keys())}")
        return result
    except ValueError as error:
        print(f"[shop/buy] ValueError: {error}")
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        print(f"[shop/buy] Unexpected error: {error}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(error)) from error


@app.get("/api/leaderboard")
async def api_leaderboard(
    external_id: ExternalId = Query(min_length=1), league: str = Query(default="bronze")
) -> dict:
    """Получить лидерборд для указанной лиги."""
    return await asyncio.to_thread(store.get_leaderboard, external_id, league)


class CoinsInvoiceRequest(BaseModel):
    external_id: ExternalId
    coins: int = Field(gt=0)
    stars: int = Field(gt=0)


@app.post("/api/coins/invoice")
async def api_coins_invoice(request: CoinsInvoiceRequest) -> dict:
    """Создать инвойс для покупки EatCoins за Telegram Stars."""
    try:
        # Получаем параметры инвойса из store
        invoice_data = store.create_coins_invoice(
            request.external_id, request.coins, request.stars
        )

        # Если Telegram Bot доступен, создаём инвойс через API
        if telegram_bot and LabeledPrice:
            try:
                # Создаём инвойс через Telegram Bot API
                invoice_link = await telegram_bot.create_invoice_link(
                    title=invoice_data["title"],
                    description=invoice_data["description"],
                    payload=invoice_data["payload"],
                    provider_token="",  # Для Stars не нужен
                    currency="XTR",  # Telegram Stars
                    prices=[LabeledPrice(label="EatCoins", amount=request.stars)],
                )
                invoice_data["invoice_url"] = invoice_link
            except Exception as bot_error:
                print(f"Ошибка создания инвойса через Bot API: {bot_error}")
                # Возвращаем заглушку если Bot API недоступен
                webapp_url = os.getenv("TELEGRAM_WEBAPP_URL", "https://example.com")
                invoice_data["invoice_url"] = (
                    f"{webapp_url}/invoice?payload={invoice_data['payload']}"
                )
        else:
            # Возвращаем заглушку если Bot не инициализирован
            webapp_url = os.getenv("TELEGRAM_WEBAPP_URL", "https://example.com")
            invoice_data["invoice_url"] = (
                f"{webapp_url}/invoice?payload={invoice_data['payload']}"
            )

        return invoice_data
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


class SpinRequest(BaseModel):
    external_id: ExternalId


@app.post("/api/spin")
async def api_spin(request: SpinRequest) -> dict:
    """Крутить колесо фортуны."""
    try:
        return await asyncio.to_thread(store.spin_wheel, request.external_id)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@app.patch("/api/users/{external_id}")
async def api_update_user(external_id: ExternalId = Path(min_length=1, max_length=128, pattern=_ExternalIdPattern), request: ProfileUpdateRequest = Body()) -> dict:
    """Обновить профиль пользователя."""
    try:
        data = request.model_dump(exclude_none=True)
        if not data:
            return await asyncio.to_thread(store.get_user_snapshot, external_id)
        return await asyncio.to_thread(store.update_profile, external_id, data)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@app.patch("/api/users/{external_id}/privacy")
async def api_update_privacy(external_id: ExternalId = Path(min_length=1, max_length=128, pattern=_ExternalIdPattern), request: PrivacyUpdateRequest = Body()) -> dict:
    """Обновить настройку приватности."""
    try:
        return await asyncio.to_thread(store.update_privacy, external_id, request.in_rating)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@app.delete("/api/users/{external_id}")
async def api_delete_user(external_id: ExternalId = Path(min_length=1, max_length=128, pattern=_ExternalIdPattern)) -> dict:
    """Удалить пользователя и все его данные."""
    try:
        await asyncio.to_thread(store.delete_user, external_id)
        return {"deleted": True}
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


class StreakRequest(BaseModel):
    external_id: ExternalId


@app.post("/api/streak")
async def api_get_streak(request: StreakRequest) -> dict:
    """Получить данные о стрике пользователя."""
    try:
        streak_data = await asyncio.to_thread(store.get_streak_data, request.external_id)
        if not streak_data:
            raise HTTPException(status_code=404, detail="User not found")
        return streak_data
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/streak/use-freeze")
async def api_use_freeze(request: StreakRequest) -> dict:
    """Использовать заморозку стрика."""
    try:
        result = await asyncio.to_thread(store.use_freeze, request.external_id)
        if not result:
            raise HTTPException(status_code=400, detail="No freezes available")
        return result
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/streak/update-history")
async def api_update_streak_history(request: StreakRequest) -> dict:
    """Обновить историю стрика (отметить день как выполненный)."""
    try:
        result = await asyncio.to_thread(store.update_streak_history, request.external_id, completed=True)
        if not result:
            raise HTTPException(status_code=404, detail="User not found")
        return result
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


class WorkoutCreateRequest(BaseModel):
    external_id: ExternalId
    exercise_name: str = Field(min_length=1)
    sets: int = 0
    reps: int = 0
    weight: float = 0
    duration_minutes: int = 0
    notes: str = ""
    workout_date: str = None


class WorkoutDeleteRequest(BaseModel):
    external_id: ExternalId
    workout_id: str = Field(min_length=1)


@app.post("/api/workouts")
async def api_add_workout(request: WorkoutCreateRequest) -> dict:
    """Добавить тренировку (старая версия)."""
    try:
        return await asyncio.to_thread(
            store.add_workout,
            request.external_id,
            request.exercise_name,
            request.sets,
            request.reps,
            request.weight,
            request.duration_minutes,
            request.notes,
            request.workout_date,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


class WorkoutCreateSimpleRequest(BaseModel):
    external_id: ExternalId
    name: str = Field(min_length=1, default="Новая тренировка")


@app.post("/api/workout/create")
async def api_create_workout(request: WorkoutCreateSimpleRequest) -> dict:
    """Создать новую тренировку (новая версия)."""
    try:
        return await asyncio.to_thread(store.create_workout, request.external_id, request.name)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/workout/start")
async def api_start_workout_new(request: WorkoutCreateSimpleRequest) -> dict:
    """Создать новую тренировку (алиас на /api/workout/create)."""
    try:
        return await asyncio.to_thread(store.create_workout, request.external_id, request.name)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.get("/api/workouts")
async def api_get_workouts(external_id: ExternalId = Query(min_length=1)) -> dict:
    """Получить список тренировок."""
    try:
        workouts = await asyncio.to_thread(store.get_workouts, external_id)
        return {"workouts": workouts}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.delete("/api/workouts")
async def api_delete_workout(request: WorkoutDeleteRequest) -> dict:
    """Удалить тренировку (старая версия)."""
    try:
        return await asyncio.to_thread(store.delete_workout, request.external_id, request.workout_id)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@app.delete("/api/workout/{workout_id}")
async def api_delete_workout_new(request: WorkoutDeleteRequest) -> dict:
    """Удалить тренировку (новая версия)."""
    try:
        return await asyncio.to_thread(store.delete_workout_new, request.external_id, request.workout_id) or {}
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


class WorkoutStartRequest(BaseModel):
    external_id: ExternalId


class WorkoutAddExerciseRequest(BaseModel):
    external_id: ExternalId
    workout_id: str = Field(min_length=1)
    exercise_name: str = Field(min_length=1)


class WorkoutAddSetRequest(BaseModel):
    external_id: ExternalId
    workout_id: str = Field(min_length=1)
    weight: float = Field(ge=0)
    reps: int = Field(ge=0)


class WorkoutActionRequest(BaseModel):
    external_id: ExternalId
    workout_id: str = Field(min_length=1)


@app.post("/api/workout/start")
async def api_start_workout(request: WorkoutStartRequest) -> dict:
    """Начать новую тренировку."""
    try:
        return await asyncio.to_thread(store.start_workout, request.external_id)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/workout/add-exercise")
async def api_add_exercise(request: WorkoutAddExerciseRequest) -> dict:
    """Добавить упражнение к тренировке."""
    try:
        return await asyncio.to_thread(
            store.add_exercise_to_workout,
            request.external_id,
            request.workout_id,
            request.exercise_name,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/workout/add-set")
async def api_add_set(request: WorkoutAddSetRequest) -> dict:
    """Добавить подход к тренировке."""
    try:
        return await asyncio.to_thread(
            store.add_set_to_workout,
            request.external_id,
            request.workout_id,
            request.weight,
            request.reps,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/workout/finish")
async def api_finish_workout(request: WorkoutActionRequest) -> dict:
    """Завершить тренировку."""
    try:
        return await asyncio.to_thread(store.finish_workout, request.external_id, request.workout_id)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/workout/cancel")
async def api_cancel_workout(request: WorkoutActionRequest) -> dict:
    """Отменить тренировку."""
    try:
        return await asyncio.to_thread(store.cancel_workout, request.external_id, request.workout_id)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


# ===== НОВЫЕ ENDPOINTS ДЛЯ ДНЕВНИКА ТРЕНИРОВОК =====


class WorkoutNameUpdateRequest(BaseModel):
    external_id: ExternalId
    name: str = Field(min_length=1)


class WorkoutRepeatRequest(BaseModel):
    external_id: ExternalId


class ExerciseAddRequest(BaseModel):
    external_id: ExternalId
    workout_id: str = Field(min_length=1)
    name: str = Field(min_length=1)


class SetAddRequest(BaseModel):
    external_id: ExternalId
    exercise_id: str = Field(min_length=1)
    weight: float = Field(ge=0)
    reps: int = Field(ge=0)


class SetUpdateRequest(BaseModel):
    external_id: ExternalId
    set_id: str = Field(min_length=1)
    weight: float = Field(ge=0)
    reps: int = Field(ge=0)
    is_done: int = Field(ge=0, le=1)


class SetDeleteRequest(BaseModel):
    external_id: ExternalId
    set_id: str = Field(min_length=1)


class ExerciseDeleteRequest(BaseModel):
    external_id: ExternalId
    exercise_id: str = Field(min_length=1)


@app.get("/api/workout/history")
async def api_workout_history(external_id: ExternalId = Query(min_length=1)) -> dict:
    """Получить историю тренировок."""
    try:
        workouts = await asyncio.to_thread(store.get_workout_history, external_id)
        return {"workouts": workouts}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.get("/api/workout/{workout_id}")
async def api_workout_detail(workout_id: str, external_id: ExternalId = Query(min_length=1)) -> dict:
    """Получить детали тренировки."""
    try:
        detail = await asyncio.to_thread(store.get_workout_detail, external_id, workout_id)
        if detail is None:
            raise HTTPException(status_code=404, detail="Workout not found")
        return detail
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.patch("/api/workout/{workout_id}")
async def api_workout_update_name(workout_id: str, request: WorkoutNameUpdateRequest) -> dict:
    """Обновить название тренировки."""
    try:
        return (
            await asyncio.to_thread(store.update_workout_name, request.external_id, workout_id, request.name)
        ) or {}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/workout/{workout_id}/finish")
async def api_workout_finish_v2(request: WorkoutActionRequest) -> dict:
    """Завершить тренировку (новая версия с подсчётом объёма)."""
    try:
        return await asyncio.to_thread(store.finish_workout_new, request.external_id, request.workout_id) or {}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/workout/{workout_id}/repeat")
async def api_workout_repeat(workout_id: str, request: WorkoutRepeatRequest) -> dict:
    """Создать копию тренировки."""
    try:
        return await asyncio.to_thread(store.repeat_workout, request.external_id, workout_id) or {}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/workout/{workout_id}/exercise")
async def api_workout_add_exercise(request: ExerciseAddRequest) -> dict:
    """Добавить упражнение к тренировке."""
    try:
        return (
            await asyncio.to_thread(
                store.add_exercise_to_workout_new,
                request.external_id, request.workout_id, request.name
            )
        ) or {}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.delete("/api/exercise/{exercise_id}")
async def api_exercise_delete(request: ExerciseDeleteRequest) -> dict:
    """Удалить упражнение."""
    try:
        return await asyncio.to_thread(store.delete_exercise, request.external_id, request.exercise_id) or {}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.post("/api/exercise/{exercise_id}/set")
async def api_exercise_add_set(request: SetAddRequest) -> dict:
    """Добавить подход к упражнению."""
    try:
        return (
            await asyncio.to_thread(
                store.add_set_to_exercise,
                request.external_id, request.exercise_id, request.weight, request.reps
            )
        ) or {}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.put("/api/set/{set_id}")
async def api_set_update(request: SetUpdateRequest) -> dict:
    """Обновить подход."""
    try:
        return (
            await asyncio.to_thread(
                store.update_set,
                request.external_id,
                request.set_id,
                request.weight,
                request.reps,
                request.is_done,
            )
        ) or {}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.delete("/api/set/{set_id}")
async def api_set_delete(request: SetDeleteRequest) -> dict:
    """Удалить подход."""
    try:
        return await asyncio.to_thread(store.delete_set, request.external_id, request.set_id) or {}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


# ===== ENDPOINTS ДЛЯ ИСТОРИИ ВЕСА (ДИНАМИКА) =====

@app.get("/api/weight/history")
async def api_get_weight_history(external_id: ExternalId = Query(min_length=1), period: str = "1m") -> dict:
    """Получить историю веса за период."""
    if period not in ("1m", "3m", "max"):
        period = "1m"
    
    history = await asyncio.to_thread(store.get_weight_history, external_id, period)
    return {"history": history}


# ===== ENDPOINTS ДЛЯ СТАТИСТИКИ ВЕСА (ИМТ И ПРОГРЕСС) =====

@app.get("/api/stats/weight")
async def api_get_weight_stats(external_id: ExternalId = Query(min_length=1)) -> dict:
    """Получить статистику веса: ИМТ, прогресс, сброшено, осталось."""
    stats = await asyncio.to_thread(store.get_weight_stats, external_id)
    return stats


# ===== TON WALLET ENDPOINTS =====

class WalletConnectRequest(BaseModel):
    external_id: ExternalId
    address: str = Field(min_length=1)


@app.post("/api/wallet/connect")
async def api_wallet_connect(request: WalletConnectRequest) -> dict:
    """Подключить TON кошелёк к аккаунту."""
    try:
        return await asyncio.to_thread(store.save_wallet_address, request.external_id, request.address)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.get("/api/wallet/status")
async def api_wallet_status(external_id: ExternalId = Query(min_length=1)) -> dict:
    """Получить статус подключения кошелька."""
    address = await asyncio.to_thread(store.get_wallet_address, external_id)
    return {"connected": address is not None, "address": address}


# ===== AUTOMATED TASKS ENDPOINTS =====

@app.post("/api/streak/check-reset")
async def api_streak_check_reset() -> dict:
    """Проверить и сбросить стрики (ежедневно в 00:01 UTC)."""
    try:
        return await asyncio.to_thread(store.check_and_reset_streaks)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@app.post("/api/leaderboard/distribute-rewards")
async def api_distribute_rewards() -> dict:
    """Начислить награды за неделю (воскресенье 23:59 UTC)."""
    try:
        return await asyncio.to_thread(store.distribute_weekly_rewards)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@app.post("/api/leaderboard/promote")
async def api_promote() -> dict:
    """Начислить бонус топ-20% пользователей (воскресенье 23:59 UTC)."""
    try:
        return await asyncio.to_thread(store.promote_top_users)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


# ===== APSCHEDULER AUTOMATED TASKS =====

scheduler = None

def init_scheduler() -> None:
    """Инициализировать и запустить планировщик задач."""
    global scheduler
    if BackgroundScheduler is None or CronTrigger is None:
        print("⚠️ APScheduler not installed. Install with: pip install apscheduler")
        return
    try:
        scheduler = BackgroundScheduler()

        # 1. Автосброс стриков — каждый день в 00:01 UTC
        scheduler.add_job(
            store.check_and_reset_streaks,
            CronTrigger(hour=0, minute=1, timezone="UTC"),
            id="streak_check_reset",
            name="Check and reset streaks",
            replace_existing=True,
        )

        # 2. Начисление наград — воскресенье 23:59 UTC
        scheduler.add_job(
            store.distribute_weekly_rewards,
            CronTrigger(day_of_week="sun", hour=23, minute=59, timezone="UTC"),
            id="weekly_rewards",
            name="Distribute weekly leaderboard rewards",
            replace_existing=True,
        )

        # 3. Повышение лиги — воскресенье 23:59 UTC (после наград)
        scheduler.add_job(
            store.promote_top_users,
            CronTrigger(day_of_week="sun", hour=23, minute=59, timezone="UTC"),
            id="league_promote",
            name="Promote top 20% users with bonus",
            replace_existing=True,
        )

        scheduler.start()
        print("✅ APScheduler started: streak check (daily 00:01), weekly rewards & promote (Sun 23:59)")
    except Exception as e:
        print(f"⚠️ Failed to start scheduler: {e}")


@app.on_event("startup")
def startup_event():
    """Запуск планировщика при старте приложения."""
    init_scheduler()


@app.on_event("shutdown")
def shutdown_event():
    """Остановка планировщика при выключении."""
    global scheduler
    if scheduler:
        scheduler.shutdown()
        print("✅ APScheduler stopped")

