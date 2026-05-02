from __future__ import annotations

import json
import os
import re
import sqlite3
import urllib.error
import urllib.request
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any


FOODS = [
    {
        "id": "food-1",
        "name": "Курица отварная (100 г)",
        "calories": 165,
        "protein": 31.0,
        "fats": 3.6,
        "carbs": 0.0,
        "category": "lunch",
    },
    {
        "id": "food-3",
        "name": "Яблоко (1 шт)",
        "calories": 95,
        "protein": 0.5,
        "fats": 0.3,
        "carbs": 25.0,
        "category": "snack",
    },
    {
        "id": "food-4",
        "name": "Яйцо куриное (1 шт)",
        "calories": 78,
        "protein": 6.3,
        "fats": 5.3,
        "carbs": 0.6,
        "category": "breakfast",
    },
    {
        "id": "food-5",
        "name": "Рис вареный (100 г)",
        "calories": 130,
        "protein": 2.7,
        "fats": 0.3,
        "carbs": 28.0,
        "category": "lunch",
    },
    {
        "id": "food-6",
        "name": "Помидор (1 шт)",
        "calories": 18,
        "protein": 0.9,
        "fats": 0.2,
        "carbs": 3.9,
        "category": "snack",
    },
]

QUEST_TEMPLATES = [
    {
        "id": "q1",
        "title": "Завтрак чемпиона",
        "description": "Съешь сбалансированный завтрак",
        "points": 3,
    },
    {
        "id": "q2",
        "title": "Обед вовремя",
        "description": "Пообедай в удобное для тебя время",
        "points": 3,
    },
    {
        "id": "q3",
        "title": "Легкий ужин",
        "description": "Ужин без переедания после 20:00",
        "points": 3,
    },
    {
        "id": "q4",
        "title": "Гидратация",
        "description": "Выпей не меньше 4 стаканов воды",
        "points": 2,
    },
    {
        "id": "q5",
        "title": "Витаминный заряд",
        "description": "Съешь фрукт или овощ",
        "points": 3,
    },
    {
        "id": "q6",
        "title": "Сила белка",
        "description": "Набери 80г белка за день",
        "points": 4,
    },
    {
        "id": "q7",
        "title": "Контроль веса",
        "description": "Взвесься сегодня",
        "points": 2,
    },
    {
        "id": "q8",
        "title": "В яблочко",
        "description": "Попади в норму калорий (±100)",
        "points": 5,
    },
]

ACHIEVEMENTS = [
    {
        "id": "a1",
        "title": "Абсолют",
        "description": "Открыть все остальные достижения",
        "points": 500,
        "tier": "legendary",
    },
    {
        "id": "a2",
        "title": "Марафонец",
        "description": "Стрик 30 дней подряд",
        "points": 120,
        "tier": "epic",
    },
    {
        "id": "a3",
        "title": "Железный Человек",
        "description": "Стрик 60 дней подряд",
        "points": 120,
        "tier": "epic",
    },
    {
        "id": "a4",
        "title": "Результат налицо",
        "description": "Сбросить 5 кг",
        "points": 120,
        "tier": "epic",
    },
    {
        "id": "a5",
        "title": "Снайпер",
        "description": "Попасть в норму калорий ±5%",
        "points": 120,
        "tier": "epic",
    },
    {
        "id": "a6",
        "title": "Летописец",
        "description": "Записать 100 приёмов пищи",
        "points": 120,
        "tier": "epic",
    },
    {
        "id": "a7",
        "title": "Преданный",
        "description": "Заходить 30 дней подряд",
        "points": 120,
        "tier": "epic",
    },
    {
        "id": "a8",
        "title": "Водный Мастер",
        "description": "Пить норму воды 7 дней подряд",
        "points": 120,
        "tier": "epic",
    },
    {
        "id": "a9",
        "title": "Про Трекер",
        "description": "Вести дневник 7 дней подряд",
        "points": 50,
        "tier": "rare",
    },
    {
        "id": "a10",
        "title": "Белковый Монстр",
        "description": "Съесть более 120г белка за день",
        "points": 50,
        "tier": "rare",
    },
    {
        "id": "a11",
        "title": "Две Недели",
        "description": "Стрик 14 дней подряд",
        "points": 50,
        "tier": "rare",
    },
    {
        "id": "a12",
        "title": "Посейдон",
        "description": "Пить воду 14 дней подряд",
        "points": 50,
        "tier": "rare",
    },
    {
        "id": "a13",
        "title": "Кето-день",
        "description": "Меньше 30г углеводов за день",
        "points": 50,
        "tier": "rare",
    },
    {
        "id": "a14",
        "title": "Экватор",
        "description": "50% калорий до 14:00",
        "points": 50,
        "tier": "rare",
    },
    {
        "id": "a15",
        "title": "Салатный Король",
        "description": "Есть овощи 3 дня подряд",
        "points": 10,
        "tier": "common",
    },
    {
        "id": "a16",
        "title": "Ранняя Пташка",
        "description": "Записать завтрак до 9 утра",
        "points": 10,
        "tier": "common",
    },
    {
        "id": "a17",
        "title": "Сладкоежка",
        "description": "Записать десерт в дневник",
        "points": 10,
        "tier": "common",
    },
    {
        "id": "a18",
        "title": "Ночной Дожор",
        "description": "Поесть после 23:00",
        "points": 10,
        "tier": "common",
    },
    {
        "id": "a19",
        "title": "Воин Выходного Дня",
        "description": "Заполнить дневник в Сб и Вс",
        "points": 10,
        "tier": "common",
    },
]


@dataclass
class OnboardingPayload:
    external_id: str
    telegram_username: str
    telegram_first_name: str
    nickname: str
    age: int
    height: float
    weight: float
    gender: str
    goal: str
    activity: float
    target_weight: float


ITEMS = {
    "ai_analysis": {"cost": 100, "type": "service", "name": "Глубокий анализ", "period": "14 дней"},
    "freeze": {"cost": 250, "type": "freeze", "name": "Заморозка"},
    "booster": {"cost": 30, "type": "booster", "name": "Бустер х2"},
    "premium_1m": {
        "cost": 2500,
        "type": "premium",
        "days": 30,
        "name": "Premium 1 месяц",
    },
    "premium_3m": {
        "cost": 6500,
        "type": "premium",
        "days": 90,
        "name": "Premium 3 месяца",
    },
    "premium_6m": {
        "cost": 10000,
        "type": "premium",
        "days": 180,
        "name": "Premium 6 месяцев",
    },
    "coins_500": {"cost": 29, "type": "coins", "amount": 500, "name": "500 EatCoins"},
    "coins_1500": {
        "cost": 75,
        "type": "coins",
        "amount": 1500,
        "name": "1500 EatCoins",
    },
    "coins_5000": {
        "cost": 199,
        "type": "coins",
        "amount": 5000,
        "name": "5000 EatCoins",
    },
}


class BackendStore:
    def __init__(self, base_dir: Path) -> None:
        self.base_dir = base_dir
        self.db_path = base_dir / "eathwm.sqlite3"
        self.recipes_path = base_dir / "src" / "recipes.json"
        self._init_db()
        self._seed_foods()
        self._seed_quests()
        self._seed_achievements()
        self._seed_promo_codes()

    def _seed_promo_codes(self) -> None:
        """Создать тестовый промокод если его нет."""
        with self._connect() as connection:
            connection.execute(
                """
                INSERT OR IGNORE INTO promo_codes (code, reward_type, reward_value, max_uses, used_count, expires_at)
                VALUES (?, ?, ?, ?, 0, ?)
                """,
                ("EAT-TEST-2024", "premium_days", 7, 100, None),
            )

    def _connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self.db_path)
        connection.row_factory = sqlite3.Row
        return connection

    def _init_db(self) -> None:
        with self._connect() as connection:
            connection.executescript(
                """
                CREATE TABLE IF NOT EXISTS users (
                    external_id TEXT PRIMARY KEY,
                    telegram_username TEXT NOT NULL DEFAULT '',
                    telegram_first_name TEXT NOT NULL DEFAULT '',
                    nickname TEXT NOT NULL DEFAULT '',
                    age INTEGER,
                    height REAL,
                    weight REAL,
                    gender TEXT,
                    goal TEXT,
                    activity REAL,
                    target_weight REAL,
                    start_weight REAL,
                    daily_calories INTEGER,
                    daily_protein INTEGER,
                    daily_fats INTEGER,
                    daily_carbs INTEGER,
                    streak_days INTEGER NOT NULL DEFAULT 0,
                    best_streak INTEGER NOT NULL DEFAULT 0,
                    freeze_count INTEGER NOT NULL DEFAULT 0,
                    streak_history TEXT NOT NULL DEFAULT '[]',
                    premium INTEGER NOT NULL DEFAULT 0,
                    premium_days_left INTEGER NOT NULL DEFAULT 0,
                    premium_expires_at TEXT,
                    eat_coins INTEGER NOT NULL DEFAULT 0,
                    completed_intro INTEGER NOT NULL DEFAULT 0,
                    in_rating INTEGER NOT NULL DEFAULT 1,
                    wallet_address TEXT,
                    referred_by TEXT,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                """
            )
            # Добавляем referred_by если колонка не существует (для старых БД)
            try:
                connection.execute("ALTER TABLE users ADD COLUMN referred_by TEXT")
            except Exception:
                pass  # Колонка уже существует

            # Добавляем поля бустера если не существуют
            try:
                connection.execute("ALTER TABLE users ADD COLUMN booster_expires_at TEXT")
            except Exception:
                pass
            try:
                connection.execute("ALTER TABLE users ADD COLUMN booster_multiplier REAL DEFAULT 1.0")
            except Exception:
                pass

            connection.executescript(
                """
                CREATE TABLE IF NOT EXISTS foods (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    calories INTEGER NOT NULL,
                    protein REAL NOT NULL,
                    fats REAL NOT NULL,
                    carbs REAL NOT NULL,
                    category TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS meal_entries (
                    id TEXT PRIMARY KEY,
                    user_external_id TEXT NOT NULL,
                    food_id TEXT NOT NULL,
                    meal_category TEXT NOT NULL,
                    quantity REAL NOT NULL,
                    calories INTEGER NOT NULL,
                    protein REAL NOT NULL,
                    fats REAL NOT NULL,
                    carbs REAL NOT NULL,
                    consumed_at TEXT NOT NULL,
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id),
                    FOREIGN KEY(food_id) REFERENCES foods(id)
                );

                CREATE TABLE IF NOT EXISTS water_entries (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_external_id TEXT NOT NULL,
                    amount_ml INTEGER NOT NULL,
                    consumed_at TEXT NOT NULL,
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id)
                );

                CREATE TABLE IF NOT EXISTS weight_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_external_id TEXT NOT NULL,
                    weight REAL NOT NULL,
                    recorded_at TEXT NOT NULL,
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id)
                );

                CREATE TABLE IF NOT EXISTS weight_entries (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_external_id TEXT NOT NULL,
                    weight REAL NOT NULL,
                    recorded_on TEXT NOT NULL,
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id)
                );

                CREATE UNIQUE INDEX IF NOT EXISTS idx_weight_entries_user_date 
                    ON weight_entries(user_external_id, recorded_on);

                CREATE TABLE IF NOT EXISTS body_measurements (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_external_id TEXT NOT NULL,
                    chest REAL,
                    waist REAL,
                    hips REAL,
                    thigh REAL,
                    arm REAL,
                    recorded_on TEXT NOT NULL,
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id)
                );

                CREATE TABLE IF NOT EXISTS quest_templates (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    description TEXT NOT NULL,
                    points INTEGER NOT NULL
                );

                CREATE TABLE IF NOT EXISTS user_quests (
                    user_external_id TEXT NOT NULL,
                    quest_id TEXT NOT NULL,
                    completed INTEGER NOT NULL DEFAULT 0,
                    PRIMARY KEY(user_external_id, quest_id),
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id),
                    FOREIGN KEY(quest_id) REFERENCES quest_templates(id)
                );

                CREATE TABLE IF NOT EXISTS favorite_recipes (
                    user_external_id TEXT NOT NULL,
                    recipe_id TEXT NOT NULL,
                    PRIMARY KEY(user_external_id, recipe_id),
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id)
                );

                CREATE TABLE IF NOT EXISTS spin_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_external_id TEXT NOT NULL,
                    prize TEXT NOT NULL,
                    coins_won INTEGER NOT NULL DEFAULT 0,
                    spun_at TEXT NOT NULL,
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id)
                );

                CREATE TABLE IF NOT EXISTS workouts (
                    id TEXT PRIMARY KEY,
                    user_external_id TEXT NOT NULL,
                    name TEXT NOT NULL DEFAULT 'Новая тренировка',
                    is_finished INTEGER NOT NULL DEFAULT 0,
                    total_weight REAL NOT NULL DEFAULT 0,
                    created_at TEXT NOT NULL,
                    finished_at TEXT,
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id)
                );

                CREATE TABLE IF NOT EXISTS exercises (
                    id TEXT PRIMARY KEY,
                    workout_id TEXT NOT NULL,
                    name TEXT NOT NULL,
                    order_index INTEGER NOT NULL DEFAULT 0,
                    FOREIGN KEY(workout_id) REFERENCES workouts(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS sets (
                    id TEXT PRIMARY KEY,
                    exercise_id TEXT NOT NULL,
                    weight REAL NOT NULL DEFAULT 0,
                    reps INTEGER NOT NULL DEFAULT 0,
                    is_done INTEGER NOT NULL DEFAULT 0,
                    order_index INTEGER NOT NULL DEFAULT 0,
                    FOREIGN KEY(exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS achievement_templates (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    description TEXT NOT NULL,
                    points INTEGER NOT NULL,
                    tier TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS user_achievements (
                    user_external_id TEXT NOT NULL,
                    achievement_id TEXT NOT NULL,
                    unlocked_at TEXT NOT NULL,
                    PRIMARY KEY(user_external_id, achievement_id),
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id),
                    FOREIGN KEY(achievement_id) REFERENCES achievement_templates(id)
                );

                CREATE TABLE IF NOT EXISTS referrals (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    referrer_external_id TEXT NOT NULL,
                    referred_external_id TEXT NOT NULL,
                    rewarded INTEGER NOT NULL DEFAULT 0,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY(referrer_external_id) REFERENCES users(external_id),
                    FOREIGN KEY(referred_external_id) REFERENCES users(external_id)
                );

                CREATE TABLE IF NOT EXISTS promo_codes (
                    code TEXT PRIMARY KEY,
                    reward_type TEXT NOT NULL,
                    reward_value INTEGER NOT NULL,
                    max_uses INTEGER NOT NULL DEFAULT 1,
                    used_count INTEGER NOT NULL DEFAULT 0,
                    expires_at TEXT
                );

                CREATE TABLE IF NOT EXISTS promo_activations (
                    user_external_id TEXT NOT NULL,
                    code TEXT NOT NULL,
                    activated_at TEXT NOT NULL,
                    PRIMARY KEY(user_external_id, code)
                );

                CREATE TABLE IF NOT EXISTS spin_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_external_id TEXT NOT NULL,
                    prize TEXT NOT NULL,
                    coins_won INTEGER NOT NULL DEFAULT 0,
                    spun_at TEXT NOT NULL,
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id)
                );

                CREATE TABLE IF NOT EXISTS friendships (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_external_id TEXT NOT NULL,
                    friend_external_id TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    UNIQUE(user_external_id, friend_external_id),
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id),
                    FOREIGN KEY(friend_external_id) REFERENCES users(external_id)
                );

                CREATE TABLE IF NOT EXISTS workout_entries (
                    id TEXT PRIMARY KEY,
                    user_external_id TEXT NOT NULL,
                    exercise_name TEXT NOT NULL,
                    sets INTEGER NOT NULL DEFAULT 0,
                    reps INTEGER NOT NULL DEFAULT 0,
                    weight REAL NOT NULL DEFAULT 0,
                    duration_minutes INTEGER NOT NULL DEFAULT 0,
                    notes TEXT NOT NULL DEFAULT '',
                    workout_date TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY(user_external_id) REFERENCES users(external_id)
                );

                CREATE TABLE IF NOT EXISTS payments (
                    id TEXT PRIMARY KEY,
                    external_id TEXT NOT NULL,
                    payment_method TEXT NOT NULL,
                    transaction_hash TEXT UNIQUE NOT NULL,
                    amount REAL NOT NULL,
                    days INTEGER NOT NULL,
                    status TEXT NOT NULL DEFAULT 'success',
                    created_at TEXT NOT NULL
                );
                """
            )

        # Добавляем колонку wallet_address если её нет
        with self._connect() as connection:
            try:
                connection.execute("ALTER TABLE users ADD COLUMN wallet_address TEXT")
            except sqlite3.OperationalError:
                pass  # Колонка уже существует

            try:
                connection.execute(
                    "ALTER TABLE users ADD COLUMN best_streak INTEGER NOT NULL DEFAULT 0"
                )
            except sqlite3.OperationalError:
                pass

            try:
                connection.execute(
                    "ALTER TABLE users ADD COLUMN freeze_count INTEGER NOT NULL DEFAULT 0"
                )
            except sqlite3.OperationalError:
                pass

            try:
                connection.execute(
                    "ALTER TABLE users ADD COLUMN streak_history TEXT NOT NULL DEFAULT '[]'"
                )
            except sqlite3.OperationalError:
                pass

            try:
                connection.execute(
                    "ALTER TABLE users ADD COLUMN last_free_spin_date TEXT"
                )
            except sqlite3.OperationalError:
                pass

            # Миграция: обновляем best_streak для всех пользователей
            connection.execute("""
                UPDATE users SET best_streak = streak_days
                WHERE best_streak < streak_days
            """)

            # Индексы для ускорения запросов по user_external_id
            connection.executescript("""
                CREATE INDEX IF NOT EXISTS idx_meal_entries_user
                    ON meal_entries(user_external_id);
                CREATE INDEX IF NOT EXISTS idx_meal_entries_user_consumed
                    ON meal_entries(user_external_id, consumed_at);
                CREATE INDEX IF NOT EXISTS idx_water_entries_user
                    ON water_entries(user_external_id);
                CREATE INDEX IF NOT EXISTS idx_water_entries_user_consumed
                    ON water_entries(user_external_id, consumed_at);
                CREATE INDEX IF NOT EXISTS idx_weight_history_user
                    ON weight_history(user_external_id);
                CREATE INDEX IF NOT EXISTS idx_weight_history_user_recorded
                    ON weight_history(user_external_id, recorded_at);
                CREATE INDEX IF NOT EXISTS idx_body_measurements_user
                    ON body_measurements(user_external_id);
                CREATE INDEX IF NOT EXISTS idx_body_measurements_user_recorded
                    ON body_measurements(user_external_id, recorded_on);
                CREATE INDEX IF NOT EXISTS idx_user_quests_user
                    ON user_quests(user_external_id);
                CREATE INDEX IF NOT EXISTS idx_user_achievements_user
                    ON user_achievements(user_external_id);
                CREATE INDEX IF NOT EXISTS idx_spin_history_user
                    ON spin_history(user_external_id);
                CREATE INDEX IF NOT EXISTS idx_spin_history_user_spun
                    ON spin_history(user_external_id, spun_at);
                CREATE INDEX IF NOT EXISTS idx_workouts_user
                    ON workouts(user_external_id);
                CREATE INDEX IF NOT EXISTS idx_workout_entries_user
                    ON workout_entries(user_external_id);
                CREATE INDEX IF NOT EXISTS idx_workout_entries_user_date
                    ON workout_entries(user_external_id, workout_date);
                CREATE INDEX IF NOT EXISTS idx_friendships_user
                    ON friendships(user_external_id);
                CREATE INDEX IF NOT EXISTS idx_friendships_friend
                    ON friendships(friend_external_id);
                CREATE INDEX IF NOT EXISTS idx_referrals_referrer
                    ON referrals(referrer_external_id);
                CREATE INDEX IF NOT EXISTS idx_referrals_referred
                    ON referrals(referred_external_id);
                CREATE INDEX IF NOT EXISTS idx_payments_user
                    ON payments(external_id);
            """)

    def _seed_foods(self) -> None:
        with self._connect() as connection:
            connection.executemany(
                """
                INSERT OR REPLACE INTO foods (id, name, calories, protein, fats, carbs, category)
                VALUES (:id, :name, :calories, :protein, :fats, :carbs, :category)
                """,
                FOODS,
            )

    def _seed_quests(self) -> None:
        with self._connect() as connection:
            connection.executemany(
                """
                INSERT OR REPLACE INTO quest_templates (id, title, description, points)
                VALUES (:id, :title, :description, :points)
                """,
                QUEST_TEMPLATES,
            )

    def _seed_achievements(self) -> None:
        with self._connect() as connection:
            connection.executemany(
                "INSERT OR REPLACE INTO achievement_templates VALUES (:id, :title, :description, :points, :tier)",
                ACHIEVEMENTS,
            )

    def list_recipes(self) -> list[dict[str, Any]]:
        with self.recipes_path.open("r", encoding="utf-8") as file:
            return json.load(file)

    def list_foods(self, search: str = "") -> list[dict[str, Any]]:
        with self._connect() as connection:
            if search:
                rows = connection.execute(
                    "SELECT * FROM foods WHERE name LIKE ? ORDER BY name",
                    (f"%{search}%",),
                ).fetchall()
            else:
                rows = connection.execute(
                    "SELECT * FROM foods ORDER BY name"
                ).fetchall()
        return [dict(row) for row in rows]

    def list_quests(self) -> list[dict[str, Any]]:
        with self._connect() as connection:
            rows = connection.execute(
                "SELECT * FROM quest_templates ORDER BY id"
            ).fetchall()
        return [dict(row) for row in rows]

    def list_achievements(self) -> list[dict[str, Any]]:
        with self._connect() as connection:
            rows = connection.execute(
                "SELECT * FROM achievement_templates ORDER BY id"
            ).fetchall()
        return [dict(row) for row in rows]

    def _check_and_unlock_achievements(
        self, connection: sqlite3.Connection, external_id: str
    ) -> list[dict]:
        """Проверяет и разблокирует достижения. Возвращает список разблокированных достижений."""
        unlocked = []
        user = connection.execute(
            "SELECT * FROM users WHERE external_id = ?",
            (external_id,),
        ).fetchone()
        if not user:
            return unlocked

        today = self._today()
        today_date = datetime.fromisoformat(today)

        def is_unlocked(achievement_id: str) -> bool:
            row = connection.execute(
                "SELECT 1 FROM user_achievements WHERE user_external_id = ? AND achievement_id = ?",
                (external_id, achievement_id),
            ).fetchone()
            return row is not None

        def unlock(achievement_id: str, points: int, title: str) -> None:
            connection.execute(
                "INSERT OR IGNORE INTO user_achievements (user_external_id, achievement_id, unlocked_at) VALUES (?, ?, ?)",
                (external_id, achievement_id, self._now_iso()),
            )
            connection.execute(
                "UPDATE users SET eat_coins = eat_coins + ? WHERE external_id = ?",
                (points, external_id),
            )
            unlocked.append({"id": achievement_id, "title": title, "points": points})

        # a2: Марафонец (streak >= 30)
        if not is_unlocked("a2") and user["streak_days"] >= 30:
            unlock("a2", 120, "Марафонец")

        # a3: Железный Человек (streak >= 60)
        if not is_unlocked("a3") and user["streak_days"] >= 60:
            unlock("a3", 120, "Железный Человек")

        # a4: Результат налицо (сбросил 5 кг)
        if not is_unlocked("a4") and (user["start_weight"] - user["weight"]) >= 5:
            unlock("a4", 120, "Результат налицо")

        # a5: Снайпер (калории в пределах ±5%)
        if not is_unlocked("a5"):
            meals = connection.execute(
                "SELECT SUM(calories) as total FROM meal_entries WHERE user_external_id = ? AND DATE(consumed_at) = ?",
                (external_id, today),
            ).fetchone()
            if meals["total"]:
                diff_ratio = meals["total"] / user["daily_calories"]
                if 0.95 <= diff_ratio <= 1.05:
                    unlock("a5", 120, "Снайпер")

        # a6: Летописец (100 приёмов пищи)
        if not is_unlocked("a6"):
            count = connection.execute(
                "SELECT COUNT(*) as cnt FROM meal_entries WHERE user_external_id = ?",
                (external_id,),
            ).fetchone()["cnt"]
            if count >= 100:
                unlock("a6", 120, "Летописец")

        # a7: Преданный (30 дней подряд заходить) — используем streak_days
        if not is_unlocked("a7") and user["streak_days"] >= 30:
            unlock("a7", 120, "Преданный")

        # a8: Водный Мастер (7 дней подряд вода)
        if not is_unlocked("a8"):
            water_days = connection.execute(
                """
                SELECT COUNT(DISTINCT DATE(consumed_at)) as days FROM water_entries
                WHERE user_external_id = ? AND DATE(consumed_at) >= DATE(?, '-6 days')
                """,
                (external_id, today),
            ).fetchone()["days"]
            if water_days >= 7:
                unlock("a8", 120, "Водный Мастер")

        # a9: Про Трекер (7 дней подряд еда)
        if not is_unlocked("a9"):
            meal_days = connection.execute(
                """
                SELECT COUNT(DISTINCT DATE(consumed_at)) as days FROM meal_entries
                WHERE user_external_id = ? AND DATE(consumed_at) >= DATE(?, '-6 days')
                """,
                (external_id, today),
            ).fetchone()["days"]
            if meal_days >= 7:
                unlock("a9", 50, "Про Трекер")

        # a10: Белковый Монстр (120г белка сегодня)
        if not is_unlocked("a10"):
            protein = connection.execute(
                "SELECT SUM(protein) as total FROM meal_entries WHERE user_external_id = ? AND DATE(consumed_at) = ?",
                (external_id, today),
            ).fetchone()["total"]
            if protein and protein >= 120:
                unlock("a10", 50, "Белковый Монстр")

        # a11: Две Недели (streak >= 14)
        if not is_unlocked("a11") and user["streak_days"] >= 14:
            unlock("a11", 50, "Две Недели")

        # a12: Посейдон (14 дней подряд вода)
        if not is_unlocked("a12"):
            water_days = connection.execute(
                """
                SELECT COUNT(DISTINCT DATE(consumed_at)) as days FROM water_entries
                WHERE user_external_id = ? AND DATE(consumed_at) >= DATE(?, '-13 days')
                """,
                (external_id, today),
            ).fetchone()["days"]
            if water_days >= 14:
                unlock("a12", 50, "Посейдон")

        # a13: Кето-день (carbs < 30 сегодня)
        if not is_unlocked("a13"):
            carbs = connection.execute(
                "SELECT SUM(carbs) as total FROM meal_entries WHERE user_external_id = ? AND DATE(consumed_at) = ?",
                (external_id, today),
            ).fetchone()["total"]
            if carbs and carbs < 30:
                unlock("a13", 50, "Кето-день")

        # a14: Экватор (50% калорий до 14:00)
        if not is_unlocked("a14"):
            morning_cal = connection.execute(
                """
                SELECT SUM(calories) as total FROM meal_entries
                WHERE user_external_id = ? AND DATE(consumed_at) = ? AND TIME(consumed_at) < '14:00'
                """,
                (external_id, today),
            ).fetchone()["total"]
            total_cal = connection.execute(
                "SELECT SUM(calories) as total FROM meal_entries WHERE user_external_id = ? AND DATE(consumed_at) = ?",
                (external_id, today),
            ).fetchone()["total"]
            if morning_cal and total_cal and morning_cal >= total_cal * 0.5:
                unlock("a14", 50, "Экватор")

        # a15: Салатный Король (овощи 3 дня подряд) — упрощённо: есть food с category snack за 3 дня
        if not is_unlocked("a15"):
            veg_days = connection.execute(
                """
                SELECT COUNT(DISTINCT DATE(m.consumed_at)) as days
                FROM meal_entries m JOIN foods f ON m.food_id = f.id
                WHERE m.user_external_id = ? AND f.category = 'snack'
                AND DATE(m.consumed_at) >= DATE(?, '-2 days')
                """,
                (external_id, today),
            ).fetchone()["days"]
            if veg_days >= 3:
                unlock("a15", 10, "Салатный Король")

        # a16: Ранняя Пташка (завтрак до 9:00)
        if not is_unlocked("a16"):
            early_breakfast = connection.execute(
                """
                SELECT 1 FROM meal_entries
                WHERE user_external_id = ? AND DATE(consumed_at) = ?
                AND meal_category = 'breakfast' AND TIME(consumed_at) < '09:00'
                """,
                (external_id, today),
            ).fetchone()
            if early_breakfast:
                unlock("a16", 10, "Ранняя Пташка")

        # a17: Сладкоежка (snack сегодня)
        if not is_unlocked("a17"):
            snack = connection.execute(
                """
                SELECT 1 FROM meal_entries
                WHERE user_external_id = ? AND DATE(consumed_at) = ? AND meal_category = 'snack'
                """,
                (external_id, today),
            ).fetchone()
            if snack:
                unlock("a17", 10, "Сладкоежка")

        # a18: Ночной Дожор (еда после 23:00)
        if not is_unlocked("a18"):
            night_meal = connection.execute(
                """
                SELECT 1 FROM meal_entries
                WHERE user_external_id = ? AND DATE(consumed_at) = ? AND TIME(consumed_at) >= '23:00'
                """,
                (external_id, today),
            ).fetchone()
            if night_meal:
                unlock("a18", 10, "Ночной Дожор")

        # a19: Воин Выходного Дня (Сб или Вс + есть еда сегодня)
        if not is_unlocked("a19"):
            weekday = today_date.weekday()
            if weekday in (5, 6):  # Сб=5, Вс=6
                has_meal = connection.execute(
                    "SELECT 1 FROM meal_entries WHERE user_external_id = ? AND DATE(consumed_at) = ?",
                    (external_id, today),
                ).fetchone()
                if has_meal:
                    unlock("a19", 10, "Воин Выходного Дня")

        # a1: Абсолют (все остальные достижения)
        if not is_unlocked("a1"):
            total_achievements = connection.execute(
                "SELECT COUNT(*) as cnt FROM achievement_templates WHERE id != 'a1'",
            ).fetchone()["cnt"]
            user_achievements = connection.execute(
                "SELECT COUNT(*) as cnt FROM user_achievements WHERE user_external_id = ? AND achievement_id != 'a1'",
                (external_id,),
            ).fetchone()["cnt"]
            if user_achievements >= total_achievements:
                unlock("a1", 500, "Абсолют")

        return unlocked

    def get_bootstrap(self, external_id: str) -> dict[str, Any]:
        return {
            "user": self.get_user_snapshot(external_id),
            "recipes": self.list_recipes(),
            "foods": self.list_foods(),
            "quests": self.get_user_quests(external_id)
            if self.user_exists(external_id)
            else self._default_quests(),
        }

    def _default_quests(self) -> list[dict[str, Any]]:
        return [{**quest, "completed": False} for quest in self.list_quests()]

    def user_exists(self, external_id: str) -> bool:
        with self._connect() as connection:
            row = connection.execute(
                "SELECT 1 FROM users WHERE external_id = ?", (external_id,)
            ).fetchone()
        return row is not None

    def upsert_onboarding(self, payload: OnboardingPayload) -> dict[str, Any]:
        targets = self._calculate_targets(payload)
        now = self._now_iso()
        with self._connect() as connection:
            existing = connection.execute(
                "SELECT created_at, start_weight FROM users WHERE external_id = ?",
                (payload.external_id,),
            ).fetchone()

            created_at = existing["created_at"] if existing else now
            start_weight = (
                existing["start_weight"]
                if existing and existing["start_weight"] is not None
                else payload.weight
            )

            connection.execute(
                """
                INSERT INTO users (
                    external_id, telegram_username, telegram_first_name, nickname, age, height, weight,
                    gender, goal, activity, target_weight, start_weight, daily_calories, daily_protein,
                    daily_fats, daily_carbs, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(external_id) DO UPDATE SET
                    telegram_username = excluded.telegram_username,
                    telegram_first_name = excluded.telegram_first_name,
                    nickname = excluded.nickname,
                    age = excluded.age,
                    height = excluded.height,
                    weight = excluded.weight,
                    gender = excluded.gender,
                    goal = excluded.goal,
                    activity = excluded.activity,
                    target_weight = excluded.target_weight,
                    daily_calories = excluded.daily_calories,
                    daily_protein = excluded.daily_protein,
                    daily_fats = excluded.daily_fats,
                    daily_carbs = excluded.daily_carbs,
                    updated_at = excluded.updated_at
                """,
                (
                    payload.external_id,
                    payload.telegram_username,
                    payload.telegram_first_name,
                    payload.nickname,
                    payload.age,
                    payload.height,
                    payload.weight,
                    payload.gender,
                    payload.goal,
                    payload.activity,
                    payload.target_weight,
                    start_weight,
                    targets["daily_calories"],
                    targets["daily_protein"],
                    targets["daily_fats"],
                    targets["daily_carbs"],
                    created_at,
                    now,
                ),
            )

            connection.execute(
                """
                INSERT INTO weight_entries (user_external_id, weight, recorded_on)
                VALUES (?, ?, ?)
                ON CONFLICT(user_external_id, recorded_on) DO UPDATE SET weight = excluded.weight
                """,
                (payload.external_id, payload.weight, self._today()),
            )

            self._ensure_user_quests(connection, payload.external_id)

        return self.get_user_snapshot(payload.external_id)

    def complete_intro(self, external_id: str) -> dict[str, Any]:
        with self._connect() as connection:
            connection.execute(
                "UPDATE users SET completed_intro = 1, updated_at = ? WHERE external_id = ?",
                (self._now_iso(), external_id),
            )
        return self.get_user_snapshot(external_id)

    def calculate_nutri_score(
        self,
        calories: int,
        protein: float,
        fats: float,
        carbs: float,
        goal: str = "maintain",
    ) -> dict[str, Any]:
        """
        Рассчитать Nutri-Score (рейтинг полезности продукта 1-10).

        Алгоритм учитывает:
        - Баланс БЖУ (белки, жиры, углеводы)
        - Калорийность
        - Соответствие цели пользователя (похудение/набор/поддержание)
        - Качество нутриентов (простые vs сложные углеводы, насыщенные жиры)

        Возвращает:
        - score: оценка от 1 до 10
        - grade: буква от A до E (A=лучший, E=худший)
        - health_icon: иконка здоровья (💚/💛/🧡/❤️)
        - reasons: список причин такой оценки
        """
        # Базовые очки (начинаем с 5)
        base_score = 5.0
        reasons = []

        # 1. Оценка баланса БЖУ
        total_macros = protein + fats + carbs
        if total_macros > 0:
            protein_ratio = protein / total_macros
            fats_ratio = fats / total_macros
            carbs_ratio = carbs / total_macros

            # Идеальный баланс: 25-35% белков, 25-35% жиров, 35-50% углеводов
            if 0.20 <= protein_ratio <= 0.40:
                base_score += 1.0
                reasons.append("✅ Хорошее количество белка")
            elif protein_ratio < 0.10:
                # Не штрафуем сильно за низкий белок если это фрукты/овощи
                if calories < 100 and carbs > 20:
                    base_score += 0.3
                    reasons.append("🍎 Натуральный продукт")
                else:
                    base_score -= 0.5
                    reasons.append("⚠️ Мало белка")

            if 0.15 <= fats_ratio <= 0.40:
                base_score += 0.5
                reasons.append("✅ Сбалансированные жиры")
            elif fats_ratio > 0.50:
                base_score -= 0.5
                reasons.append("⚠️ Много жиров")

            if 0.30 <= carbs_ratio <= 0.60:
                base_score += 0.5
                reasons.append("✅ Нормальные углеводы")
            elif carbs_ratio > 0.70 and calories < 100:
                # Не штрафуем за высокоуглеводные низкокалорийные продукты (фрукты)
                base_score += 0.3
                reasons.append("🍎 Натуральные углеводы")

        # 2. Оценка калорийности (на 100г порцию)
        # Нормальная калорийность: 50-250 ккал на 100г
        calories_per_100 = calories  # предполагаем что данные на 100г
        if 30 <= calories_per_100 <= 200:
            base_score += 1.0
            reasons.append("✅ Умеренная калорийность")
        elif calories_per_100 > 350:
            base_score -= 1.0
            reasons.append("⚠️ Высокая калорийность")
        elif calories_per_100 < 30:
            base_score += 0.5
            reasons.append("✅ Низкая калорийность")

        # 3. Коррекция по цели пользователя
        if goal == "lose":
            # Для похудения: меньше калорий, больше белка
            if calories_per_100 <= 150 and protein >= 15:
                base_score += 1.0
                reasons.append("🎯 Отлично для похудения")
            elif calories_per_100 <= 100 and carbs > 15:
                # Фрукты/овощи хороши для похудения
                base_score += 0.5
                reasons.append("🎯 Хорошо для похудения")
            elif calories_per_100 > 300:
                base_score -= 0.5
                reasons.append("⚠️ Многовато для похудения")
        elif goal == "gain":
            # Для набора: больше калорий и белка
            if calories_per_100 >= 150 and protein >= 20:
                base_score += 1.0
                reasons.append("🎯 Отлично для набора массы")
            elif calories_per_100 < 50:
                base_score -= 0.3
                reasons.append("⚠️ Мало калорий для набора")

        # 4. Оценка качества продукта
        # Высокий белок + низкие углеводы = хорошо
        if protein >= 20 and carbs <= 10:
            base_score += 0.5
            reasons.append("💪 Высокобелковый продукт")

        # Натуральные углеводы (фрукты, овощи)
        if carbs >= 15 and protein >= 0.3 and calories < 120:
            base_score += 0.5
            reasons.append("🥗 Натуральные витамины")

        # Ограничиваем score от 1 до 10
        final_score = max(1, min(10, round(base_score)))

        # Определяем буквенную оценку
        if final_score >= 9:
            grade = "A"
            health_icon = "💚"
        elif final_score >= 7:
            grade = "B"
            health_icon = "💚"
        elif final_score >= 5:
            grade = "C"
            health_icon = "💛"
        elif final_score >= 3:
            grade = "D"
            health_icon = "🧡"
        else:
            grade = "E"
            health_icon = "❤️"

        return {
            "score": final_score,
            "grade": grade,
            "health_icon": health_icon,
            "reasons": reasons if reasons else ["⚖️ Сбалансированный продукт"],
        }

    def add_meal(
        self,
        external_id: str,
        food_id: str,
        category: str,
        quantity: float,
        custom_food: dict | None = None,
    ) -> dict[str, Any]:
        with self._connect() as connection:
            # Если передана custom_food — используем её, иначе ищем в базе
            if custom_food:
                food = custom_food
            else:
                food = connection.execute(
                    "SELECT * FROM foods WHERE id = ?", (food_id,)
                ).fetchone()
                if food is None:
                    raise ValueError("Food not found")

            consumed_at = self._now_iso()
            meal_id = (
                f"{external_id}:{int(datetime.now(tz=timezone.utc).timestamp() * 1000)}"
            )

            today = self._today()
            yesterday = self._yesterday()

            last_meal = connection.execute(
                """
                SELECT DATE(consumed_at) as meal_date
                FROM meal_entries
                WHERE user_external_id = ?
                ORDER BY consumed_at DESC
                LIMIT 1
                """,
                (external_id,),
            ).fetchone()

            if last_meal:
                last_date = last_meal["meal_date"]
                
                # Проверяем streak_history чтобы не увеличивать стрик больше одного раза в день
                streak_history = json.loads(connection.execute(
                    "SELECT streak_history FROM users WHERE external_id = ?",
                    (external_id,),
                ).fetchone()["streak_history"] or "[]")
                
                if last_date < yesterday:
                    new_streak = 1
                elif last_date == yesterday:
                    current_streak = connection.execute(
                        "SELECT streak_days FROM users WHERE external_id = ?",
                        (external_id,),
                    ).fetchone()["streak_days"]
                    # Увеличиваем стрик только если сегодня ещё не увеличивали
                    if today not in streak_history:
                        new_streak = current_streak + 1
                    else:
                        new_streak = current_streak
                else:
                    # last_date == today (уже добавляли сегодня)
                    current_streak = connection.execute(
                        "SELECT streak_days FROM users WHERE external_id = ?",
                        (external_id,),
                    ).fetchone()["streak_days"]
                    new_streak = current_streak
            else:
                new_streak = 1

            connection.execute(
                "UPDATE users SET streak_days = ? WHERE external_id = ?",
                (new_streak, external_id),
            )

            # Обновляем best_streak если текущий стал больше
            connection.execute(
                """
                UPDATE users SET best_streak = (
                    SELECT MAX(streak_days, best_streak)
                    FROM users WHERE external_id = ?
                ) WHERE external_id = ?
                """,
                (external_id, external_id),
            )

            # Для custom_food берём значения напрямую, для обычных — умножаем на quantity
            if custom_food:
                calories = int(custom_food.get("calories", 0) * quantity)
                protein = round(float(custom_food.get("protein", 0)) * quantity, 1)
                fats = round(float(custom_food.get("fats", 0)) * quantity, 1)
                carbs = round(float(custom_food.get("carbs", 0)) * quantity, 1)
            else:
                calories = round(food["calories"] * quantity)
                protein = round(food["protein"] * quantity, 1)
                fats = round(food["fats"] * quantity, 1)
                carbs = round(food["carbs"] * quantity, 1)

            connection.execute(
                """
                INSERT INTO meal_entries (
                    id, user_external_id, food_id, meal_category, quantity, calories, protein, fats, carbs, consumed_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    meal_id,
                    external_id,
                    food_id,
                    category,
                    quantity,
                    calories,
                    protein,
                    fats,
                    carbs,
                    consumed_at,
                ),
            )

            # Получаем цель пользователя для расчета Nutri-Score
            user_goal = connection.execute(
                "SELECT goal FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()
            goal = user_goal["goal"] if user_goal else "maintain"

        with self._connect() as connection:
            achievements_unlocked = self._check_and_unlock_achievements(connection, external_id)
            connection.commit()

        # Рассчитываем Nutri-Score для добавленного продукта
        nutri_score = self.calculate_nutri_score(
            calories=calories,
            protein=protein,
            fats=fats,
            carbs=carbs,
            goal=goal,
        )

        result = self.get_user_snapshot(external_id)
        # Добавляем Nutri-Score последнего добавленного продукта
        if result and "meals" in result and len(result["meals"]) > 0:
            result["last_meal_nutri_score"] = nutri_score
        result["achievements_unlocked"] = achievements_unlocked

        auto_quest_result = self.check_auto_quests(external_id)
        if auto_quest_result:
            auto_quest_result["achievements_unlocked"] = achievements_unlocked
            return auto_quest_result
        return result

    def delete_meal(self, external_id: str, meal_id: str) -> dict[str, Any]:
        with self._connect() as connection:
            meal = connection.execute(
                "SELECT id FROM meal_entries WHERE id = ? AND user_external_id = ?",
                (meal_id, external_id),
            ).fetchone()
            if meal is None:
                raise ValueError("Meal not found or access denied")

            connection.execute(
                "DELETE FROM meal_entries WHERE id = ? AND user_external_id = ?",
                (meal_id, external_id),
            )
        return self.get_user_snapshot(external_id)

    def update_meal(self, external_id: str, meal_id: str, weight: int, calories: int, protein: float, fats: float, carbs: float) -> dict[str, Any]:
        with self._connect() as connection:
            meal = connection.execute(
                "SELECT id FROM meal_entries WHERE id = ? AND user_external_id = ?",
                (meal_id, external_id),
            ).fetchone()
            if meal is None:
                raise ValueError("Meal not found or access denied")

            # Обновляем запись с новыми значениями
            connection.execute(
                """
                UPDATE meal_entries
                SET calories = ?, protein = ?, fats = ?, carbs = ?, quantity = ?
                WHERE id = ? AND user_external_id = ?
                """,
                (calories, protein, fats, carbs, weight / 100.0, meal_id, external_id),
            )
            achievements_unlocked = self._check_and_unlock_achievements(connection, external_id)
            connection.commit()

        result = self.get_user_snapshot(external_id)
        result["achievements_unlocked"] = achievements_unlocked
        auto_quest_result = self.check_auto_quests(external_id)
        if auto_quest_result:
            auto_quest_result["achievements_unlocked"] = achievements_unlocked
            return auto_quest_result
        return result

    def add_water(self, external_id: str, amount_ml: int) -> dict[str, Any]:
        with self._connect() as connection:
            connection.execute(
                "INSERT INTO water_entries (user_external_id, amount_ml, consumed_at) VALUES (?, ?, ?)",
                (external_id, amount_ml, self._now_iso()),
            )
            achievements_unlocked = self._check_and_unlock_achievements(connection, external_id)
            connection.commit()
        result = self.get_user_snapshot(external_id)
        result["achievements_unlocked"] = achievements_unlocked
        auto_quest_result = self.check_auto_quests(external_id)
        if auto_quest_result:
            auto_quest_result["achievements_unlocked"] = achievements_unlocked
            return auto_quest_result
        return result

    def remove_water(self, external_id: str) -> dict[str, Any]:
        with self._connect() as connection:
            # Найти последнюю запись за сегодня
            today = self._today()
            last_entry = connection.execute(
                """
                SELECT id FROM water_entries
                WHERE user_external_id = ? AND DATE(consumed_at) = ?
                ORDER BY consumed_at DESC
                LIMIT 1
                """,
                (external_id, today),
            ).fetchone()

            if last_entry:
                # Удалить последнюю запись
                connection.execute(
                    "DELETE FROM water_entries WHERE id = ?",
                    (last_entry["id"],),
                )
            achievements_unlocked = self._check_and_unlock_achievements(connection, external_id)
            connection.commit()
        result = self.get_user_snapshot(external_id)
        if result:
            result["achievements_unlocked"] = achievements_unlocked
        return result

    def can_spin(self, external_id: str) -> bool:
        with self._connect() as connection:
            last_spin = connection.execute(
                """
                SELECT spun_at FROM spin_history
                WHERE user_external_id = ?
                ORDER BY spun_at DESC
                LIMIT 1
                """,
                (external_id,),
            ).fetchone()
        if not last_spin:
            return True
        last_date = last_spin["spun_at"].split("T")[0]
        return last_date != self._today()

    def spin_wheel(self, external_id: str) -> dict[str, Any]:
        """
        Крутить колесо фортуны — 12 секторов с новыми вероятностями.
        FREE SPIN: если баланс < 20 и сегодня ещё не был free spin — бесплатно.
        Иначе — списание 20 монет.
        """
        import random

        # ═══════════════════════════════════════════════════════
        # 12 секторов колеса (индекс 0-11)
        # ═══════════════════════════════════════════════════════
        sectors = [
            # (index, prize_id, reward_type, reward_amount, reward_label, weight_percent)
            (0,  "coins_5",      "coins",   5,    "5 монет 🪙",          25.0),
            (1,  "coins_10",     "coins",   10,   "10 монет 🪙",         20.0),
            (2,  "coins_20",     "coins",   20,   "20 монет 🪙",         15.0),
            (3,  "coins_50",     "coins",   50,   "50 монет 🪙",         10.0),
            (4,  "coins_100",    "coins",   100,  "100 монет 🪙",         8.0),
            (5,  "booster",      "booster", 1,    "⚡ Бустер х2 на 24ч",   6.0),
            (6,  "freeze",       "freeze",  1,    "❄️ Заморозка стрика",    6.0),
            (7,  "coins_500",    "coins",   500,  "⭐ 500 монет",          4.0),
            (8,  "coins_1000",   "coins",   1000, "1000 монет 🪙",         3.0),
            (9,  "premium_30d",  "premium", 30,   "30 дней Premium 🎉",    2.0),
            (10, "premium_365d", "premium", 365,  "1 год Premium 👑",      0.5),
            (11, "nothing",      "nothing", 0,    "Ничего не выпало 😔",    0.5),
        ]

        total_weight = sum(s[5] for s in sectors)  # = 100.0

        # ═══════════════════════════════════════════════════════
        # FREE SPIN / списание монет
        # ═══════════════════════════════════════════════════════
        today_str = self._today()
        is_free_spin = False

        with self._connect() as connection:
            user = connection.execute(
                "SELECT eat_coins, last_free_spin_date FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()
            if not user:
                raise ValueError("User not found")

            current_balance = user["eat_coins"]
            last_free_spin = user["last_free_spin_date"] or ""

            # Проверяем был ли уже спин сегодня
            already_spun = connection.execute(
                "SELECT COUNT(*) as cnt FROM spin_history WHERE user_external_id = ? AND DATE(spun_at) = ?",
                (external_id, today_str),
            ).fetchone()["cnt"] > 0

            if current_balance >= 20:
                # Баланс >= 20: платный спин (20 монет) — можно неограниченно
                connection.execute(
                    "UPDATE users SET eat_coins = eat_coins - 20, updated_at = ? WHERE external_id = ?",
                    (self._now_iso(), external_id),
                )
            elif not already_spun and last_free_spin != today_str:
                # FREE SPIN: баланс < 20 И первый спин сегодня
                is_free_spin = True
                connection.execute(
                    "UPDATE users SET last_free_spin_date = ?, updated_at = ? WHERE external_id = ?",
                    (today_str, self._now_iso(), external_id),
                )
            else:
                # Баланс < 20 и уже крутили сегодня (или free spin уже был)
                if already_spun:
                    raise ValueError("Вы уже крутили колесо сегодня. Нужно 20+ монет для ещё одного спина.")
                else:
                    raise ValueError("Недостаточно монет для кручения (нужно 20)")

            connection.commit()

        # ═══════════════════════════════════════════════════════
        # Выбор сектора по весам
        # ═══════════════════════════════════════════════════════
        rand = random.uniform(0, total_weight)
        cumulative = 0.0
        selected = sectors[-1]  # fallback — nothing
        for sector in sectors:
            cumulative += sector[5]
            if rand <= cumulative:
                selected = sector
                break

        sector_index, prize_id, reward_type, reward_amount, reward_label, _ = selected

        # ═══════════════════════════════════════════════════════
        # Начисление награды
        # ═══════════════════════════════════════════════════════
        with self._connect() as connection:
            print(f"[spin_wheel] Выбран сектор {sector_index}: {prize_id} (тип={reward_type}, кол-во={reward_amount})")
            print(f"[spin_wheel] reward_label: {reward_label}")

            if reward_type == "coins":
                # Начисляем монеты БЕЗ бустера (колесо фортуны — случайный приз, не заработок)
                connection.execute(
                    "UPDATE users SET eat_coins = eat_coins + ?, updated_at = ? WHERE external_id = ?",
                    (reward_amount, self._now_iso(), external_id),
                )

            elif reward_type == "booster":
                # Бустер х2 на 24 часа
                from datetime import timedelta, timezone
                booster_expires = (datetime.now(timezone.utc) + timedelta(hours=24)).isoformat()
                connection.execute(
                    "UPDATE users SET booster_multiplier = 2.0, booster_expires_at = ?, updated_at = ? WHERE external_id = ?",
                    (booster_expires, self._now_iso(), external_id),
                )

            elif reward_type == "freeze":
                # Заморозка стрика
                connection.execute(
                    "UPDATE users SET freeze_count = freeze_count + 1, updated_at = ? WHERE external_id = ?",
                    (self._now_iso(), external_id),
                )

            elif reward_type == "premium":
                # Premium — inline, без вызова activate_premium (чтобы остаться в транзакции)
                now_utc = datetime.now(timezone.utc)
                current_user = connection.execute(
                    "SELECT premium, premium_days_left, premium_expires_at FROM users WHERE external_id = ?",
                    (external_id,),
                ).fetchone()

                new_days = (current_user["premium_days_left"] or 0) + reward_amount

                if current_user["premium_expires_at"]:
                    try:
                        expires = datetime.fromisoformat(
                            str(current_user["premium_expires_at"]).replace("Z", "+00:00")
                        )
                        if expires > now_utc:
                            new_expires = expires + timedelta(days=reward_amount)
                        else:
                            new_expires = now_utc + timedelta(days=reward_amount)
                    except Exception:
                        new_expires = now_utc + timedelta(days=reward_amount)
                else:
                    new_expires = now_utc + timedelta(days=reward_amount)

                connection.execute(
                    "UPDATE users SET premium = 1, premium_days_left = ?, premium_expires_at = ?, updated_at = ? WHERE external_id = ?",
                    (new_days, new_expires.isoformat(), self._now_iso(), external_id),
                )

            elif reward_type == "nothing":
                # Ничего не начисляем
                pass

            # Запись в историю спинов
            connection.execute(
                "INSERT INTO spin_history (user_external_id, prize, coins_won, spun_at) VALUES (?, ?, ?, ?)",
                (external_id, prize_id, reward_amount if reward_type == "coins" else 0, self._now_iso()),
            )
            connection.commit()

            # Новый баланс
            new_balance = connection.execute(
                "SELECT eat_coins FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()["eat_coins"]

        return {
            "sector_index": sector_index,
            "reward_type": reward_type,
            "reward_amount": reward_amount,
            "reward_label": reward_label,
            "new_balance": new_balance,
        }

    def toggle_quest(self, external_id: str, quest_id: str) -> dict[str, Any]:
        with self._connect() as connection:
            self._ensure_user_quests(connection, external_id)
            current = connection.execute(
                "SELECT completed FROM user_quests WHERE user_external_id = ? AND quest_id = ?",
                (external_id, quest_id),
            ).fetchone()
            if current is None:
                raise ValueError("Quest not found")

            new_completed = 0 if current["completed"] else 1
            connection.execute(
                "UPDATE user_quests SET completed = ? WHERE user_external_id = ? AND quest_id = ?",
                (new_completed, external_id, quest_id),
            )

            # Если завершаем квест — начисляем монеты
            coins_earned = 0
            reason = ""
            if new_completed == 1:
                quest = connection.execute(
                    "SELECT points, title FROM quest_templates WHERE id = ?",
                    (quest_id,),
                ).fetchone()
                if quest and quest["points"] > 0:
                    actual = self._add_coins_with_booster(connection, external_id, quest["points"])
                    coins_earned = actual
                    reason = f"✅ {quest['title']} +{actual} 🪙"

            achievements_unlocked = self._check_and_unlock_achievements(connection, external_id)
            connection.commit()

        result = self.get_user_snapshot(external_id)
        if result is None:
            return {"coins_earned": 0, "reason": "", "achievements_unlocked": []}
        result["coins_earned"] = coins_earned
        result["reason"] = reason
        result["achievements_unlocked"] = achievements_unlocked
        return result

    def add_favorite(self, external_id: str, recipe_id: str) -> dict[str, Any]:
        with self._connect() as connection:
            connection.execute(
                "INSERT OR IGNORE INTO favorite_recipes (user_external_id, recipe_id) VALUES (?, ?)",
                (external_id, recipe_id),
            )
        return self.get_user_snapshot(external_id)

    def remove_favorite(self, external_id: str, recipe_id: str) -> dict[str, Any]:
        with self._connect() as connection:
            connection.execute(
                "DELETE FROM favorite_recipes WHERE user_external_id = ? AND recipe_id = ?",
                (external_id, recipe_id),
            )
        return self.get_user_snapshot(external_id)

    def check_auto_quests(self, external_id: str) -> dict[str, Any] | None:
        """Проверяет и выполняет авто-квесты q6, q7, q8. Возвращает snapshot если были изменения."""
        with self._connect() as connection:
            user = connection.execute(
                "SELECT * FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()
            if not user:
                return None

            today = self._today()
            changes_made = False
            coins_earned = 0
            reasons = []

            # q6: Сила белка (80г белка)
            q6 = connection.execute(
                "SELECT completed FROM user_quests WHERE user_external_id = ? AND quest_id = 'q6'",
                (external_id,),
            ).fetchone()
            if q6 and not q6["completed"]:
                meals = connection.execute(
                    """
                    SELECT SUM(protein) as total_protein FROM meal_entries
                    WHERE user_external_id = ? AND DATE(consumed_at) = ?
                    """,
                    (external_id, today),
                ).fetchone()
                if meals["total_protein"] and meals["total_protein"] >= 80:
                    connection.execute(
                        "UPDATE user_quests SET completed = 1 WHERE user_external_id = ? AND quest_id = 'q6'",
                        (external_id,),
                    )
                    actual = self._add_coins_with_booster(connection, external_id, 4)
                    coins_earned += actual
                    reasons.append(f"💪 Сила белка +{actual} 🪙")
                    changes_made = True

            # q7: Контроль веса (взвесься сегодня)
            q7 = connection.execute(
                "SELECT completed FROM user_quests WHERE user_external_id = ? AND quest_id = 'q7'",
                (external_id,),
            ).fetchone()
            if q7 and not q7["completed"]:
                weight_today = connection.execute(
                    "SELECT 1 FROM weight_entries WHERE user_external_id = ? AND recorded_on = ?",
                    (external_id, today),
                ).fetchone()
                if weight_today:
                    connection.execute(
                        "UPDATE user_quests SET completed = 1 WHERE user_external_id = ? AND quest_id = 'q7'",
                        (external_id,),
                    )
                    actual = self._add_coins_with_booster(connection, external_id, 2)
                    coins_earned += actual
                    reasons.append(f"⚖️ Контроль веса +{actual} 🪙")
                    changes_made = True

            # q8: В яблочко (калории в пределах ±100 от нормы)
            q8 = connection.execute(
                "SELECT completed FROM user_quests WHERE user_external_id = ? AND quest_id = 'q8'",
                (external_id,),
            ).fetchone()
            if q8 and not q8["completed"]:
                meals = connection.execute(
                    """
                    SELECT SUM(calories) as total_calories FROM meal_entries
                    WHERE user_external_id = ? AND DATE(consumed_at) = ?
                    """,
                    (external_id, today),
                ).fetchone()
                if meals["total_calories"]:
                    diff = abs(meals["total_calories"] - user["daily_calories"])
                    if diff <= 100:
                        connection.execute(
                            "UPDATE user_quests SET completed = 1 WHERE user_external_id = ? AND quest_id = 'q8'",
                            (external_id,),
                        )
                        actual = self._add_coins_with_booster(connection, external_id, 5)
                        coins_earned += actual
                        reasons.append(f"🎯 В яблочко +{actual} 🪙")
                        changes_made = True

            if changes_made:
                connection.execute(
                    "UPDATE users SET updated_at = ? WHERE external_id = ?",
                    (self._now_iso(), external_id),
                )
                self._check_and_unlock_achievements(connection, external_id)
                connection.commit()

        if changes_made:
            result = self.get_user_snapshot(external_id)
            if result is None:
                return {"coins_earned": coins_earned, "reason": " + ".join(reasons) if reasons else ""}
            result["coins_earned"] = coins_earned
            result["reason"] = " + ".join(reasons) if reasons else ""
            return result
        return None

    def add_weight(self, external_id: str, weight: float) -> dict[str, Any]:
        """Добавить запись о весе в историю. Каждое взвешивание — отдельная запись."""
        with self._connect() as connection:
            connection.execute(
                "UPDATE users SET weight = ?, updated_at = ? WHERE external_id = ?",
                (weight, self._now_iso(), external_id),
            )
            connection.execute(
                """
                INSERT INTO weight_entries (user_external_id, weight, recorded_on)
                VALUES (?, ?, ?)
                """,
                (external_id, weight, self._now_iso()),
            )
            # Добавляем запись в weight_history для графика динамики
            connection.execute(
                """
                INSERT INTO weight_history (user_external_id, weight, recorded_at)
                VALUES (?, ?, ?)
                """,
                (external_id, weight, self._now_iso()),
            )
            achievements_unlocked = self._check_and_unlock_achievements(connection, external_id)
            connection.commit()

        result = self.get_user_snapshot(external_id)
        result["achievements_unlocked"] = achievements_unlocked
        auto_quest_result = self.check_auto_quests(external_id)
        if auto_quest_result:
            auto_quest_result["achievements_unlocked"] = achievements_unlocked
            return auto_quest_result
        return result

    def get_weight_history(self, external_id: str) -> list[dict[str, Any]]:
        """Получить историю взвешиваний."""
        with self._connect() as connection:
            rows = connection.execute(
                """
                SELECT weight, recorded_at as recorded_on
                FROM weight_history
                WHERE user_external_id = ?
                ORDER BY recorded_at DESC
                """,
                (external_id,),
            ).fetchall()
            
            # Конвертируем дату в формат понятный JavaScript
            history = []
            for row in rows:
                history.append({
                    "weight": row["weight"],
                    "recorded_on": row["recorded_on"].replace(" ", "T") if row["recorded_on"] else None
                })
            
            return history

    def add_measurement(
        self,
        external_id: str,
        chest: float | None = None,
        waist: float | None = None,
        hips: float | None = None,
        thigh: float | None = None,
        arm: float | None = None,
    ) -> dict[str, Any]:
        """Добавить запись о замерах тела."""
        with self._connect() as connection:
            connection.execute(
                """
                INSERT INTO body_measurements (user_external_id, chest, waist, hips, thigh, arm, recorded_on)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (external_id, chest, waist, hips, thigh, arm, self._now_iso()),
            )
            self._check_and_unlock_achievements(connection, external_id)

        result = self.get_user_snapshot(external_id)
        auto_quest_result = self.check_auto_quests(external_id)
        return auto_quest_result if auto_quest_result else result

    def get_measurements(self, external_id: str) -> list[dict[str, Any]]:
        """Получить историю замеров тела."""
        with self._connect() as connection:
            rows = connection.execute(
                """
                SELECT id, chest, waist, hips, thigh, arm, recorded_on
                FROM body_measurements
                WHERE user_external_id = ?
                ORDER BY recorded_on DESC
                """,
                (external_id,),
            ).fetchall()
            return [dict(row) for row in rows]

    def delete_measurement(self, external_id: str, measurement_id: int) -> dict[str, Any]:
        """Удалить запись о замерах."""
        with self._connect() as connection:
            connection.execute(
                "DELETE FROM body_measurements WHERE id = ? AND user_external_id = ?",
                (measurement_id, external_id),
            )
        return self.get_user_snapshot(external_id)

    def update_measurement(
        self,
        external_id: str,
        measurement_id: int,
        chest: float | None,
        waist: float | None,
        hips: float | None,
        thigh: float | None,
        arm: float | None,
    ) -> dict[str, Any]:
        """Обновить запись о замерах."""
        with self._connect() as connection:
            # Проверяем, что замер принадлежит пользователю
            existing = connection.execute(
                "SELECT * FROM body_measurements WHERE id = ? AND user_external_id = ?",
                (measurement_id, external_id),
            ).fetchone()
            
            if existing is None:
                raise ValueError("Замер не найден")
            
            # Обновляем только указанные поля
            updates = []
            values = []
            if chest is not None:
                updates.append("chest = ?")
                values.append(chest)
            if waist is not None:
                updates.append("waist = ?")
                values.append(waist)
            if hips is not None:
                updates.append("hips = ?")
                values.append(hips)
            if thigh is not None:
                updates.append("thigh = ?")
                values.append(thigh)
            if arm is not None:
                updates.append("arm = ?")
                values.append(arm)
            
            if updates:
                values.append(measurement_id)
                values.append(external_id)
                connection.execute(
                    f"UPDATE body_measurements SET {', '.join(updates)} WHERE id = ? AND user_external_id = ?",
                    values,
                )
            
        return self.get_user_snapshot(external_id)

    def get_user_snapshot(self, external_id: str) -> dict[str, Any] | None:
        with self._connect() as connection:
            user = connection.execute(
                "SELECT * FROM users WHERE external_id = ?", (external_id,)
            ).fetchone()
            if user is None:
                return None

            meals = connection.execute(
                """
                SELECT 
                    meal_entries.id,
                    meal_entries.user_external_id,
                    meal_entries.food_id,
                    meal_entries.meal_category,
                    meal_entries.quantity,
                    meal_entries.calories,
                    meal_entries.protein,
                    meal_entries.fats,
                    meal_entries.carbs,
                    meal_entries.consumed_at,
                    COALESCE(foods.name, 'AI Блюдо') as name
                FROM meal_entries
                LEFT JOIN foods ON foods.id = meal_entries.food_id
                WHERE user_external_id = ?
                ORDER BY consumed_at DESC
                """,
                (external_id,),
            ).fetchall()
            waters = connection.execute(
                "SELECT amount_ml, consumed_at FROM water_entries WHERE user_external_id = ? ORDER BY consumed_at DESC",
                (external_id,),
            ).fetchall()
            weights = connection.execute(
                "SELECT recorded_on, weight FROM weight_entries WHERE user_external_id = ? ORDER BY recorded_on ASC",
                (external_id,),
            ).fetchall()
            favorites = connection.execute(
                "SELECT recipe_id FROM favorite_recipes WHERE user_external_id = ? ORDER BY recipe_id",
                (external_id,),
            ).fetchall()
            achievements = connection.execute(
                "SELECT achievement_id, unlocked_at FROM user_achievements WHERE user_external_id = ?",
                (external_id,),
            ).fetchall()

        today = self._today()
        today_meals = [row for row in meals if row["consumed_at"].startswith(today)]
        today_water = [row for row in waters if row["consumed_at"].startswith(today)]

        eaten_calories = sum(int(row["calories"]) for row in today_meals)
        eaten_protein = round(sum(float(row["protein"]) for row in today_meals), 1)
        eaten_fats = round(sum(float(row["fats"]) for row in today_meals), 1)
        eaten_carbs = round(sum(float(row["carbs"]) for row in today_meals), 1)
        water_intake = sum(int(row["amount_ml"]) for row in today_water)
        quests = self.get_user_quests(external_id)
        completed_quests = [quest["id"] for quest in quests if quest["completed"]]

        # Получаем цель пользователя для расчета Nutri-Score
        user_goal = user["goal"] if user["goal"] else "maintain"

        return {
            "id": user["external_id"],
            "nickname": user["nickname"],
            "age": user["age"],
            "height": user["height"],
            "weight": user["weight"],
            "gender": user["gender"],
            "goal": user["goal"],
            "activity": user["activity"],
            "targetWeight": user["target_weight"],
            "startWeight": user["start_weight"],
            "createdAt": user["created_at"],
            "premium": bool(user["premium"]),
            "premiumDaysLeft": user["premium_days_left"],
            "waterIntake": water_intake,
            "eatCoins": user["eat_coins"],
            "dailyCalories": user["daily_calories"],
            "dailyProtein": user["daily_protein"],
            "dailyFats": user["daily_fats"],
            "dailyCarbs": user["daily_carbs"],
            "eatenCalories": eaten_calories,
            "eatenProtein": eaten_protein,
            "eatenFats": eaten_fats,
            "eatenCarbs": eaten_carbs,
            "streakDays": user["streak_days"],
            "meals": [
                {
                    "id": row["id"],
                    "name": row["name"],
                    "category": row["meal_category"],
                    "timestamp": row["consumed_at"],
                    "calories": row["calories"],
                    "protein": row["protein"],
                    "fats": row["fats"],
                    "carbs": row["carbs"],
                    "quantity": row["quantity"],
                    "nutri_score": self.calculate_nutri_score(
                        calories=int(row["calories"]),
                        protein=float(row["protein"]),
                        fats=float(row["fats"]),
                        carbs=float(row["carbs"]),
                        goal=user_goal,
                    ),
                }
                for row in meals
            ],
            "completedQuests": completed_quests,
            "favorites": [row["recipe_id"] for row in favorites],
            "bodyMeasurements": [],
            "weights": [
                {"date": row["recorded_on"], "weight": row["weight"]} for row in weights
            ],
            "completedIntro": bool(user["completed_intro"]),
            "quests": quests,
            "canSpin": self.can_spin(external_id),
            "achievements": [
                {"id": row["achievement_id"], "unlockedAt": row["unlocked_at"]}
                for row in achievements
            ],
            "achievementCount": len(achievements),
            "premiumExpiresOn": self._get_premium_expires_on(user)
            if user["premium"]
            else None,
            "inRating": bool(user["in_rating"])
            if user["in_rating"] is not None
            else True,
            "walletAddress": user["wallet_address"]
            if "wallet_address" in user.keys()
            else None,
        }

    def get_stats(self, external_id: str, period: str) -> dict[str, Any]:
        """Получить статистику за период: week (7 дней), month (30 дней), year (365 дней)."""
        with self._connect() as connection:
            user = connection.execute(
                "SELECT * FROM users WHERE external_id = ?", (external_id,)
            ).fetchone()
            if user is None:
                raise ValueError("User not found")

            # Определяем количество дней и формат группировки
            if period == "week":
                days_count = 7
                # Группировка по дням недели
                meal_stats = connection.execute(
                    """
                    SELECT 
                        strftime('%w', consumed_at) as day_num,
                        AVG(calories) as avg_calories,
                        AVG(protein) as avg_protein,
                        AVG(fats) as avg_fats,
                        AVG(carbs) as avg_carbs
                    FROM meal_entries
                    WHERE user_external_id = ?
                    AND date(consumed_at) >= date('now', '-7 days')
                    GROUP BY strftime('%w', consumed_at)
                    ORDER BY day_num
                """,
                    (external_id,),
                ).fetchall()

                # Создаём словарь с данными по дням (ПН=0 ... ВС=6)
                day_data = {
                    i: {"calories": 0, "protein": 0, "fats": 0, "carbs": 0}
                    for i in range(7)
                }
                for row in meal_stats:
                    # strftime('%w') возвращает 0 для ВС, 1 для ПН, ..., 6 для СБ
                    # Конвертируем: ПН=0, ВТ=1, ..., ВС=6
                    day_num = (int(row["day_num"]) + 6) % 7
                    day_data[day_num] = {
                        "calories": round(row["avg_calories"] or 0),
                        "protein": round(row["avg_protein"] or 0, 1),
                        "fats": round(row["avg_fats"] or 0, 1),
                        "carbs": round(row["avg_carbs"] or 0, 1),
                    }

                chart_data = [day_data[i] for i in range(7)]

            elif period == "month":
                days_count = 30
                # Группировка по неделям
                meal_stats = connection.execute(
                    """
                    SELECT 
                        strftime('%W', consumed_at) as week_num,
                        AVG(calories) as avg_calories,
                        AVG(protein) as avg_protein,
                        AVG(fats) as avg_fats,
                        AVG(carbs) as avg_carbs
                    FROM meal_entries
                    WHERE user_external_id = ?
                    AND date(consumed_at) >= date('now', '-30 days')
                    GROUP BY strftime('%W', consumed_at)
                    ORDER BY week_num
                """,
                    (external_id,),
                ).fetchall()

                chart_data = [
                    {
                        "calories": round(row["avg_calories"] or 0),
                        "protein": round(row["avg_protein"] or 0, 1),
                        "fats": round(row["avg_fats"] or 0, 1),
                        "carbs": round(row["avg_carbs"] or 0, 1),
                    }
                    for row in meal_stats
                ]
                # Заполняем до 5 недель если данных меньше
                while len(chart_data) < 5:
                    chart_data.append(
                        {"calories": 0, "protein": 0, "fats": 0, "carbs": 0}
                    )

            elif period == "year":
                days_count = 365
                # Группировка по месяцам
                meal_stats = connection.execute(
                    """
                    SELECT 
                        strftime('%m', consumed_at) as month_num,
                        AVG(calories) as avg_calories,
                        AVG(protein) as avg_protein,
                        AVG(fats) as avg_fats,
                        AVG(carbs) as avg_carbs
                    FROM meal_entries
                    WHERE user_external_id = ?
                    AND date(consumed_at) >= date('now', '-365 days')
                    GROUP BY strftime('%m', consumed_at)
                    ORDER BY month_num
                """,
                    (external_id,),
                ).fetchall()

                chart_data = [
                    {
                        "calories": round(row["avg_calories"] or 0),
                        "protein": round(row["avg_protein"] or 0, 1),
                        "fats": round(row["avg_fats"] or 0, 1),
                        "carbs": round(row["avg_carbs"] or 0, 1),
                    }
                    for row in meal_stats
                ]
                # Заполняем до 12 месяцев если данных меньше
                while len(chart_data) < 12:
                    chart_data.append(
                        {"calories": 0, "protein": 0, "fats": 0, "carbs": 0}
                    )
            else:
                raise ValueError("Invalid period")

        # Считаем общие средние
        total_avg_calories = (
            sum(d["calories"] for d in chart_data) / len(chart_data)
            if chart_data
            else 0
        )
        total_avg_protein = (
            sum(d["protein"] for d in chart_data) / len(chart_data) if chart_data else 0
        )
        total_avg_fats = (
            sum(d["fats"] for d in chart_data) / len(chart_data) if chart_data else 0
        )
        total_avg_carbs = (
            sum(d["carbs"] for d in chart_data) / len(chart_data) if chart_data else 0
        )

        return {
            "period": period,
            "avgCalories": round(total_avg_calories),
            "avgProtein": round(total_avg_protein, 1),
            "avgFats": round(total_avg_fats, 1),
            "avgCarbs": round(total_avg_carbs, 1),
            "goal": user["daily_calories"],
            "chartData": chart_data,
        }

    def _get_premium_expires_on(self, user: sqlite3.Row) -> str | None:
        if not user["premium"] or user["premium_days_left"] <= 0:
            return None
        from datetime import timedelta

        today = datetime.now(tz=timezone.utc).date()
        return (today + timedelta(days=user["premium_days_left"])).isoformat()

    def get_user_quests(self, external_id: str) -> list[dict[str, Any]]:
        with self._connect() as connection:
            self._ensure_user_quests(connection, external_id)
            rows = connection.execute(
                """
                SELECT quest_templates.id, quest_templates.title, quest_templates.description, quest_templates.points, user_quests.completed
                FROM user_quests
                JOIN quest_templates ON quest_templates.id = user_quests.quest_id
                WHERE user_quests.user_external_id = ?
                ORDER BY quest_templates.id
                """,
                (external_id,),
            ).fetchall()
        return [
            {
                "id": row["id"],
                "title": row["title"],
                "description": row["description"],
                "points": row["points"],
                "completed": bool(row["completed"]),
            }
            for row in rows
        ]

    def _ensure_user_quests(
        self, connection: sqlite3.Connection, external_id: str
    ) -> None:
        quest_ids = [quest["id"] for quest in QUEST_TEMPLATES]
        connection.executemany(
            "INSERT OR IGNORE INTO user_quests (user_external_id, quest_id, completed) VALUES (?, ?, 0)",
            [(external_id, quest_id) for quest_id in quest_ids],
        )

    def _calculate_targets(self, payload: OnboardingPayload) -> dict[str, int]:
        if payload.gender == "M":
            bmr = 10 * payload.weight + 6.25 * payload.height - 5 * payload.age + 5
        else:
            bmr = 10 * payload.weight + 6.25 * payload.height - 5 * payload.age - 161

        tdee = bmr * payload.activity
        daily_calories = tdee
        if payload.goal == "lose":
            daily_calories -= 400
        if payload.goal == "gain":
            daily_calories += 400

        daily_protein = round(payload.weight * 1.6)
        daily_fats = round((daily_calories * 0.3) / 9)
        daily_carbs = round((daily_calories - daily_protein * 4 - daily_fats * 9) / 4)

        return {
            "daily_calories": round(daily_calories),
            "daily_protein": daily_protein,
            "daily_fats": daily_fats,
            "daily_carbs": daily_carbs,
        }

    def _now_iso(self) -> str:
        return (
            datetime.now(tz=timezone.utc)
            .replace(microsecond=0)
            .isoformat()
            .replace("+00:00", "Z")
        )

    def _today(self) -> str:
        return self._now_iso().split("T")[0]

    def _yesterday(self) -> str:
        today = datetime.now().date()
        return (today - timedelta(days=1)).isoformat()

    def verify_ton_transaction(self, transaction_hash: str, expected_amount: float, expected_address: str) -> bool:
        """
        Верификация TON транзакции через toncenter.com API.
        Проверяет: существование транзакции, адрес получателя, сумму, статус.
        Возвращает True если всё верно, False если нет.
        """
        import urllib.request
        import urllib.error
        import json

        try:
            url = f"https://toncenter.com/api/v2/getTransaction?hash={transaction_hash}"
            req = urllib.request.Request(url)
            req.add_header("Accept", "application/json")

            with urllib.request.urlopen(req, timeout=30) as response:
                data = json.loads(response.read().decode("utf-8"))

            result = data.get("result", {})
            if not result:
                print(f"[TON verify] Транзакция не найдена: {transaction_hash}")
                return False

            # Проверяем адрес получателя
            out_msgs = result.get("out_msgs", [])
            if not out_msgs:
                print(f"[TON verify] Нет исходящих сообщений в транзакции")
                return False

            found_valid_output = False
            for msg in out_msgs:
                dest_address = msg.get("destination", "")
                # Нормализуем адреса для сравнения (убираем префикс и приводим к нижнему регистру)
                norm_dest = dest_address.replace("0:", "").lower() if dest_address else ""
                norm_expected = expected_address.lower()

                if norm_dest == norm_expected or dest_address == expected_address:
                    # Проверяем сумму (в нанотонах, делим на 1e9)
                    amount_nano = int(msg.get("value", 0))
                    amount_ton = amount_nano / 1e9
                    # Допускаем погрешность 0.01 TON
                    if abs(amount_ton - expected_amount) <= 0.01:
                        found_valid_output = True
                        break
                    else:
                        print(f"[TON verify] Сумма не совпадает: ожидаемо {expected_amount}, получено {amount_ton}")

            if not found_valid_output:
                return False

            # Проверяем статус (транзакция успешная если есть block info)
            lt = result.get("lt")
            if not lt:
                print(f"[TON verify] Транзакция не подтверждена (нет LT)")
                return False

            print(f"[TON verify] Транзакция верифицирована: {transaction_hash[:16]}... amount={expected_amount} TON")
            return True

        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8") if e.fp else ""
            print(f"[TON verify] HTTP Error {e.code}: {body[:200]}")
            return False
        except Exception as e:
            print(f"[TON verify] Ошибка верификации: {e}")
            return False

    def activate_premium(self, external_id: str, days: int) -> dict[str, Any]:
        from datetime import datetime, timedelta, timezone

        with self._connect() as connection:
            user = connection.execute(
                "SELECT premium, premium_days_left, premium_expires_at FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()
            if not user:
                raise ValueError("User not found")

            new_days = user["premium_days_left"] + days if user["premium"] else days

            # Устанавливаем premium_expires_at
            now = datetime.now(timezone.utc)
            if user["premium_expires_at"]:
                # Проверяем не истёк ли срок
                try:
                    expires = datetime.fromisoformat(user["premium_expires_at"].replace("Z", "+00:00"))
                    if expires > now:
                        # Продлеваем от существующей даты
                        new_expires = expires + timedelta(days=days)
                    else:
                        # Срок истёк — отсчитываем от сегодня
                        new_expires = now + timedelta(days=days)
                except Exception:
                    new_expires = now + timedelta(days=days)
            else:
                # Нет даты — устанавливаем от сегодня
                new_expires = now + timedelta(days=days)

            connection.execute(
                "UPDATE users SET premium = 1, premium_days_left = ?, premium_expires_at = ?, updated_at = ? WHERE external_id = ?",
                (new_days, new_expires.isoformat(), self._now_iso(), external_id),
            )
            connection.commit()

        return self.get_user_snapshot(external_id)

    def get_premium_status(self, external_id: str) -> dict[str, Any]:
        with self._connect() as connection:
            user = connection.execute(
                "SELECT premium, premium_days_left FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()
            if not user:
                raise ValueError("User not found")

        active = bool(user["premium"]) and user["premium_days_left"] > 0
        days_left = user["premium_days_left"] if active else 0
        expires_on = None
        if active:
            from datetime import timedelta

            today = datetime.now(tz=timezone.utc).date()
            expires_on = (today + timedelta(days=days_left)).isoformat()

        return {"active": active, "days_left": days_left, "expires_on": expires_on}

    def apply_referral(self, referrer_id: str, referred_id: str) -> dict[str, Any]:
        if referrer_id == referred_id:
            raise ValueError("Нельзя пригласить самого себя")

        with self._connect() as connection:
            existing = connection.execute(
                "SELECT 1 FROM referrals WHERE referred_external_id = ?",
                (referred_id,),
            ).fetchone()
            if existing:
                raise ValueError("Этот пользователь уже был приглашён")

            # Проверим что реферер существует
            referrer = connection.execute(
                "SELECT * FROM users WHERE external_id = ?", (referrer_id,)
            ).fetchone()
            if not referrer:
                raise ValueError("Реферер не найден")

            now = self._now_iso()
            connection.execute(
                "INSERT INTO referrals (referrer_external_id, referred_external_id, rewarded, created_at) VALUES (?, ?, 0, ?)",
                (referrer_id, referred_id, now),
            )

            connection.execute(
                "UPDATE referrals SET rewarded = 1 WHERE referrer_external_id = ? AND referred_external_id = ?",
                (referrer_id, referred_id),
            )

            # Сохраняем referred_by в таблице users
            connection.execute(
                "UPDATE users SET referred_by = ?, updated_at = ? WHERE external_id = ?",
                (referrer_id, now, referred_id),
            )

            # Начисляем награду: +3 дня премиума + 150 монет
            current_days = referrer["premium_days_left"] if referrer["premium"] else 0
            new_days = current_days + 3

            if (
                referrer["premium"]
                and referrer["premium_days_left"] > 0
                and referrer["premium_expires_at"]
            ):
                # Продлеваем текущую подписку
                premium_expires = datetime.fromisoformat(
                    referrer["premium_expires_at"].replace("Z", "+00:00")
                )
                new_expires = premium_expires + timedelta(days=3)
                connection.execute(
                    "UPDATE users SET premium = 1, premium_days_left = ?, premium_expires_at = ?, eat_coins = eat_coins + 150, updated_at = ? WHERE external_id = ?",
                    (new_days, new_expires.isoformat(), now, referrer_id),
                )
            else:
                # Активируем новую подписку
                new_expires = datetime.now(timezone.utc) + timedelta(days=3)
                connection.execute(
                    "UPDATE users SET premium = 1, premium_days_left = ?, premium_expires_at = ?, eat_coins = eat_coins + 150, updated_at = ? WHERE external_id = ?",
                    (new_days, new_expires.isoformat(), now, referrer_id),
                )

            connection.commit()

            # Проверяем бонус за 3 рефералов
            bonus_granted = self.check_referral_bonus(referrer_id)

        result = self.get_user_snapshot(referrer_id)
        result["bonus_granted"] = bonus_granted
        return result

    def get_referral_link(self, external_id: str) -> str:
        import os
        import urllib.parse

        bot_username = os.getenv("TELEGRAM_BOT_USERNAME", "EathWMBot")
        encoded_id = urllib.parse.quote(external_id, safe="")
        return f"https://t.me/{bot_username}?start=ref_{encoded_id}"

    def update_profile(self, external_id: str, data: dict) -> dict[str, Any]:
        if not self.user_exists(external_id):
            raise ValueError("User not found")

        allowed = {
            "weight",
            "target_weight",
            "height",
            "age",
            "gender",
            "goal",
            "activity",
            "daily_calories",
            "wallet_address",  # Добавлено: адрес крипто-кошелька
        }
        fields = {k: v for k, v in data.items() if k in allowed and v is not None}

        if not fields:
            return self.get_user_snapshot(external_id)

        # Миграция: добавляем колонку wallet_address, если её нет
        if "wallet_address" in fields:
            try:
                with self._connect() as connection:
                    connection.execute("ALTER TABLE users ADD COLUMN wallet_address TEXT")
            except Exception:
                pass  # Колонка уже существует

        if "weight" in fields:
            with self._connect() as connection:
                today = self._today()
                connection.execute(
                    """INSERT OR REPLACE INTO weight_entries (user_external_id, recorded_on, weight)
                       VALUES (?, ?, ?)""",
                    (external_id, today, fields["weight"]),
                )
                # Добавляем запись в weight_history
                connection.execute(
                    """INSERT INTO weight_history (user_external_id, weight, recorded_at)
                       VALUES (?, ?, ?)""",
                    (external_id, fields["weight"], self._now_iso()),
                )
                connection.execute(
                    "UPDATE users SET weight = ?, updated_at = ? WHERE external_id = ?",
                    (fields["weight"], self._now_iso(), external_id),
                )
            fields.pop("weight")

        recalc_triggers = {"height", "age", "gender", "goal", "activity"}
        if recalc_triggers & set(fields.keys()) and "daily_calories" not in fields:
            with self._connect() as connection:
                user = connection.execute(
                    "SELECT * FROM users WHERE external_id = ?", (external_id,)
                ).fetchone()
            payload_data = {
                "external_id": external_id,
                "telegram_username": user["telegram_username"] or "",
                "telegram_first_name": user["telegram_first_name"] or "",
                "nickname": user["nickname"],
                "age": fields.get("age", user["age"]),
                "height": fields.get("height", user["height"]),
                "weight": user["weight"],
                "gender": fields.get("gender", user["gender"]),
                "goal": fields.get("goal", user["goal"]),
                "activity": fields.get("activity", user["activity"]),
                "target_weight": user["target_weight"],
            }
            targets = self._calculate_targets(OnboardingPayload(**payload_data))
            fields["daily_calories"] = targets["daily_calories"]
            fields["daily_protein"] = targets["daily_protein"]
            fields["daily_fats"] = targets["daily_fats"]
            fields["daily_carbs"] = targets["daily_carbs"]

        if fields:
            set_clause = ", ".join(f"{k} = ?" for k in fields)
            values = list(fields.values()) + [self._now_iso(), external_id]
            with self._connect() as connection:
                connection.execute(
                    f"UPDATE users SET {set_clause}, updated_at = ? WHERE external_id = ?",
                    values,
                )

        return self.get_user_snapshot(external_id)

    def update_privacy(self, external_id: str, in_rating: bool) -> dict[str, Any]:
        try:
            with self._connect() as connection:
                connection.execute(
                    "ALTER TABLE users ADD COLUMN in_rating INTEGER NOT NULL DEFAULT 1"
                )
        except sqlite3.OperationalError:
            pass  # Колонка уже существует
        with self._connect() as connection:
            connection.execute(
                "UPDATE users SET in_rating = ?, updated_at = ? WHERE external_id = ?",
                (1 if in_rating else 0, self._now_iso(), external_id),
            )
        return self.get_user_snapshot(external_id)

    def delete_user(self, external_id: str) -> None:
        # Whitelist допустимых таблиц — защита от SQL injection
        _ALLOWED_TABLES = frozenset({
            "meal_entries",
            "water_entries",
            "weight_entries",
            "user_quests",
            "user_achievements",
            "favorite_recipes",
            "spin_history",
            "referrals",
        })
        tables = [
            "meal_entries",
            "water_entries",
            "weight_entries",
            "user_quests",
            "user_achievements",
            "favorite_recipes",
            "spin_history",
            "referrals",
        ]
        with self._connect() as connection:
            for table in tables:
                if table not in _ALLOWED_TABLES:
                    raise ValueError(f"Unexpected table name: {table!r}")
                try:
                    connection.execute(
                        f"DELETE FROM {table} WHERE user_external_id = ?",
                        (external_id,),
                    )
                except sqlite3.Error as exc:
                    # Логируем ошибку удаления, но продолжаем
                    print(f"⚠️ Ошибка удаления из {table}: {exc}")
            connection.execute(
                "DELETE FROM users WHERE external_id = ?", (external_id,)
            )

    def list_recipes(self) -> list[dict[str, Any]]:
        with self.recipes_path.open("r", encoding="utf-8") as file:
            return json.load(file)

    def create_promo(
        self,
        code: str,
        reward_type: str,
        reward_value: int,
        max_uses: int,
        expires_at: str | None = None,
    ) -> dict[str, Any]:
        """Создать промокод."""
        with self._connect() as connection:
            connection.execute(
                """
                INSERT INTO promo_codes (code, reward_type, reward_value, max_uses, used_count, expires_at)
                VALUES (?, ?, ?, ?, 0, ?)
                ON CONFLICT(code) DO UPDATE SET
                    reward_type = excluded.reward_type,
                    reward_value = excluded.reward_value,
                    max_uses = excluded.max_uses,
                    expires_at = excluded.expires_at
                """,
                (code, reward_type, reward_value, max_uses, expires_at),
            )
        return {
            "success": True,
            "code": code,
            "reward_type": reward_type,
            "reward_value": reward_value,
            "max_uses": max_uses,
        }

    def activate_promo(self, external_id: str, code: str) -> dict[str, Any]:
        """Активировать промокод для пользователя."""
        with self._connect() as connection:
            # Найти промокод
            promo = connection.execute(
                "SELECT * FROM promo_codes WHERE code = ?", (code,)
            ).fetchone()

            if promo is None:
                raise ValueError("Промокод не найден")

            # Проверить использование
            if promo["used_count"] >= promo["max_uses"]:
                raise ValueError("Промокод уже использован")

            # Проверить срок действия
            if promo["expires_at"]:
                expires_at = datetime.fromisoformat(
                    promo["expires_at"].replace("Z", "+00:00")
                )
                if datetime.now(timezone.utc) > expires_at:
                    raise ValueError("Промокод истёк")

            # Проверить, не активировал ли уже пользователь этот промокод
            existing = connection.execute(
                "SELECT 1 FROM promo_activations WHERE user_external_id = ? AND code = ?",
                (external_id, code),
            ).fetchone()

            if existing:
                raise ValueError("Вы уже использовали этот промокод")

            # Применить награду
            user = connection.execute(
                "SELECT * FROM users WHERE external_id = ?", (external_id,)
            ).fetchone()

            if user is None:
                raise ValueError("Пользователь не найден")

            reward_description = ""

            if promo["reward_type"] == "premium_days":
                # Активировать премиум
                current_days = user["premium_days_left"] if user["premium"] else 0
                new_days = current_days + promo["reward_value"]
                now = self._now_iso()

                if user["premium"] and user["premium_days_left"] > 0:
                    # Продлить текущую подписку
                    premium_expires = (
                        datetime.fromisoformat(
                            user["premium_expires_at"].replace("Z", "+00:00")
                        )
                        if user["premium_expires_at"]
                        else datetime.now(timezone.utc)
                    )
                    new_expires = premium_expires + timedelta(
                        days=promo["reward_value"]
                    )
                    connection.execute(
                        "UPDATE users SET premium = 1, premium_days_left = ?, premium_expires_at = ?, updated_at = ? WHERE external_id = ?",
                        (new_days, new_expires.isoformat(), now, external_id),
                    )
                else:
                    # Активировать новую подписку
                    new_expires = datetime.now(timezone.utc) + timedelta(
                        days=promo["reward_value"]
                    )
                    connection.execute(
                        "UPDATE users SET premium = 1, premium_days_left = ?, premium_expires_at = ?, updated_at = ? WHERE external_id = ?",
                        (new_days, new_expires.isoformat(), now, external_id),
                    )

                reward_description = f"{promo['reward_value']} дней Premium"

            elif promo["reward_type"] == "coins":
                # Начислить монеты
                new_coins = user["eat_coins"] + promo["reward_value"]
                connection.execute(
                    "UPDATE users SET eat_coins = ?, updated_at = ? WHERE external_id = ?",
                    (new_coins, self._now_iso(), external_id),
                )
                reward_description = f"{promo['reward_value']} EatCoin"

            elif promo["reward_type"] == "both":
                # И премиум, и монеты
                current_days = user["premium_days_left"] if user["premium"] else 0
                new_days = current_days + promo["reward_value"]
                new_coins = user["eat_coins"] + promo["reward_value"]
                now = self._now_iso()

                if user["premium"] and user["premium_days_left"] > 0:
                    premium_expires = (
                        datetime.fromisoformat(
                            user["premium_expires_at"].replace("Z", "+00:00")
                        )
                        if user["premium_expires_at"]
                        else datetime.now(timezone.utc)
                    )
                    new_expires = premium_expires + timedelta(
                        days=promo["reward_value"]
                    )
                    connection.execute(
                        "UPDATE users SET premium = 1, premium_days_left = ?, premium_expires_at = ?, eat_coins = ?, updated_at = ? WHERE external_id = ?",
                        (
                            new_days,
                            new_expires.isoformat(),
                            new_coins,
                            now,
                            external_id,
                        ),
                    )
                else:
                    new_expires = datetime.now(timezone.utc) + timedelta(
                        days=promo["reward_value"]
                    )
                    connection.execute(
                        "UPDATE users SET premium = 1, premium_days_left = ?, premium_expires_at = ?, eat_coins = ?, updated_at = ? WHERE external_id = ?",
                        (
                            new_days,
                            new_expires.isoformat(),
                            new_coins,
                            now,
                            external_id,
                        ),
                    )

                reward_description = f"{promo['reward_value']} дней Premium + {promo['reward_value']} EatCoin"

            else:
                raise ValueError(f"Неизвестный тип награды: {promo['reward_type']}")

            # Записать активацию
            connection.execute(
                "INSERT INTO promo_activations (user_external_id, code, activated_at) VALUES (?, ?, ?)",
                (external_id, code, self._now_iso()),
            )

            # Увеличить счётчик использования
            connection.execute(
                "UPDATE promo_codes SET used_count = used_count + 1 WHERE code = ?",
                (code,),
            )

        # Вернуть обновлённый snapshot пользователя
        return {
            "success": True,
            "message": reward_description,
            "user": self.get_user_snapshot(external_id),
        }

    def save_wallet(self, external_id: str, address: str) -> dict:
        """Сохранить адрес кошелька пользователя."""
        with self._connect() as connection:
            connection.execute(
                "UPDATE users SET wallet_address = ?, updated_at = ? WHERE external_id = ?",
                (address, self._now_iso(), external_id),
            )
        return self.get_user_snapshot(external_id)

    def search_user(self, username: str) -> dict | None:
        """Найти пользователя по nickname."""
        with self._connect() as connection:
            user = connection.execute(
                "SELECT external_id, nickname FROM users WHERE nickname = ?",
                (username.lstrip("@"),),
            ).fetchone()
        if not user:
            return None
        return {"external_id": user["external_id"], "nickname": user["nickname"]}

    def add_friend(self, user_id: str, friend_id: str) -> dict:
        """Добавить друга."""
        if user_id == friend_id:
            raise ValueError("Нельзя добавить себя")
        with self._connect() as connection:
            connection.execute(
                "INSERT OR IGNORE INTO friendships VALUES (NULL,?,?,?)",
                (user_id, friend_id, self._now_iso()),
            )
            connection.execute(
                "INSERT OR IGNORE INTO friendships VALUES (NULL,?,?,?)",
                (friend_id, user_id, self._now_iso()),
            )
        return self.get_friends(user_id)

    def get_friends(self, user_id: str) -> dict:
        """Получить список друзей и событий."""
        with self._connect() as connection:
            rows = connection.execute(
                """SELECT u.nickname, u.external_id, f.created_at
                   FROM friendships f
                   JOIN users u ON u.external_id = f.friend_external_id
                   WHERE f.user_external_id = ?
                   ORDER BY f.created_at DESC""",
                (user_id,),
            ).fetchall()

            events = connection.execute(
                """SELECT u.nickname, r.created_at
                   FROM referrals r
                   JOIN users u ON u.external_id = r.referred_external_id
                   WHERE r.referrer_external_id = ?
                   ORDER BY r.created_at DESC""",
                (user_id,),
            ).fetchall()

        return {
            "friends": [
                {
                    "nickname": r["nickname"],
                    "external_id": r["external_id"],
                    "addedAt": r["created_at"],
                }
                for r in rows
            ],
            "events": [
                {
                    "nickname": r["nickname"],
                    "text": f"{r['nickname']} принял твоё приглашение",
                    "date": r["created_at"],
                }
                for r in events
            ],
            "count": len(rows),
        }

    def buy_item(self, external_id: str, item_id: str) -> dict:
        """Купить товар за монеты. Атомарная проверка баланса + списание в одной транзакции."""
        from datetime import datetime, timedelta, timezone

        item = ITEMS.get(item_id)
        if not item:
            raise ValueError("Товар не найден")

        with self._connect() as connection:
            # Атомарное списание с проверкой баланса через WHERE
            # Это предотвращает race condition: если другой запрос уже списал монеты,
            # rowcount будет 0 и мы узнаем об этом
            cursor = connection.execute(
                "UPDATE users SET eat_coins = eat_coins - ?, updated_at = ? "
                "WHERE external_id = ? AND eat_coins >= ?",
                (item["cost"], self._now_iso(), external_id, item["cost"]),
            )
            if cursor.rowcount == 0:
                # Проверяем причину: пользователь не найден или недостаточно монет
                user = connection.execute(
                    "SELECT eat_coins FROM users WHERE external_id = ?", (external_id,)
                ).fetchone()
                if not user:
                    raise ValueError("Пользователь не найден")
                raise ValueError("Недостаточно монет")

            # Получаем актуальные данные пользователя после UPDATE
            user = connection.execute(
                "SELECT eat_coins, premium, premium_days_left, premium_expires_at FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()

            # Применяем бонус в зависимости от типа товара
            if item["type"] == "premium":
                # Premium — inline, без вызова activate_premium (чтобы остаться в транзакции)
                now_utc = datetime.now(timezone.utc)
                if user["premium_expires_at"]:
                    try:
                        expires = datetime.fromisoformat(
                            str(user["premium_expires_at"]).replace("Z", "+00:00")
                        )
                        if expires > now_utc:
                            new_expires = expires + timedelta(days=item["days"])
                        else:
                            new_expires = now_utc + timedelta(days=item["days"])
                    except Exception:
                        new_expires = now_utc + timedelta(days=item["days"])
                else:
                    new_expires = now_utc + timedelta(days=item["days"])

                new_days = (user.get("premium_days_left", 0) or 0) + item["days"]
                connection.execute(
                    "UPDATE users SET premium = 1, premium_days_left = ?, premium_expires_at = ?, updated_at = ? WHERE external_id = ?",
                    (new_days, new_expires.isoformat(), self._now_iso(), external_id),
                )
                connection.commit()
                return self.get_user_snapshot(external_id)

            elif item["type"] == "freeze":
                connection.execute(
                    "UPDATE users SET freeze_count = freeze_count + 1, updated_at = ? WHERE external_id = ?",
                    (self._now_iso(), external_id),
                )
                connection.commit()
                return self.get_user_snapshot(external_id)

            elif item["type"] == "booster":
                booster_expires = (datetime.now(timezone.utc) + timedelta(hours=24)).isoformat()
                connection.execute(
                    "UPDATE users SET booster_multiplier = 2.0, booster_expires_at = ?, updated_at = ? WHERE external_id = ?",
                    (booster_expires, self._now_iso(), external_id),
                )
                connection.commit()
                return self.get_user_snapshot(external_id)

            elif item["type"] == "service":
                connection.commit()  # Фиксируем списание монет
                print(f"[shop] Запуск глубокого AI-анализа для {external_id}")
                analysis = self.deep_ai_analysis(external_id)

                # Если все модели упали — возвращаем монеты
                if analysis.get("refund"):
                    print(f"[shop] AI-анализ не удался, возвращаем {item['cost']} монет")
                    with self._connect() as conn2:
                        conn2.execute(
                            "UPDATE users SET eat_coins = eat_coins + ?, updated_at = ? WHERE external_id = ?",
                            (item["cost"], self._now_iso(), external_id),
                        )
                        conn2.commit()
                    result = self.get_user_snapshot(external_id)
                    result["ai_analysis"] = analysis
                    result["refunded"] = True
                    return result

                result = self.get_user_snapshot(external_id)
                result["ai_analysis"] = analysis
                result["analysis_type"] = "deep"
                return result

            connection.commit()
        return self.get_user_snapshot(external_id)

    def get_leaderboard(self, external_id: str, league: str = "bronze") -> dict:
        """Получить лидерборд для указанной лиги."""
        ranges = {
            "bronze": (0, 999),
            "silver": (1000, 2999),
            "gold": (3000, 5999),
            "platinum": (6000, 9999),
            "diamond": (10000, 999999),
        }

        multipliers = {
            "bronze": 1,
            "silver": 2,
            "gold": 5,
            "platinum": 10,
            "diamond": 20,
        }

        league_names = {
            "bronze": "БРОНЗА",
            "silver": "СЕРЕБРО",
            "gold": "ЗОЛОТО",
            "platinum": "ПЛАТИНА",
            "diamond": "АЛМАЗ",
        }

        with self._connect() as connection:
            all_users = connection.execute(
                """SELECT external_id, nickname, eat_coins, premium, streak_days
                   FROM users
                   WHERE in_rating = 1 OR in_rating IS NULL
                   ORDER BY eat_coins DESC
                   LIMIT 50"""
            ).fetchall()

            hall_of_fame = connection.execute(
                """SELECT external_id, nickname, premium, streak_days
                   FROM users
                   WHERE streak_days > 0
                   ORDER BY streak_days DESC
                   LIMIT 50"""
            ).fetchall()

        min_exp, max_exp = ranges.get(league, (0, 999))

        filtered = [u for u in all_users if min_exp <= u["eat_coins"] <= max_exp]

        my_position = next(
            (i + 1 for i, u in enumerate(all_users) if u["external_id"] == external_id),
            None,
        )

        my_exp = next(
            (u["eat_coins"] for u in all_users if u["external_id"] == external_id), 0
        )

        my_league = "bronze"
        for l, (min_e, max_e) in ranges.items():
            if min_e <= my_exp <= max_e:
                my_league = l
                break

        def get_reward(pos):
            if pos == 0:
                return (
                    1000
                    if league == "bronze"
                    else 2000
                    if league == "silver"
                    else 5000
                    if league == "gold"
                    else 10000
                    if league == "platinum"
                    else 20000
                )
            if pos in (1, 2):
                return (
                    500
                    if league == "bronze"
                    else 1000
                    if league == "silver"
                    else 2500
                    if league == "gold"
                    else 5000
                    if league == "platinum"
                    else 10000
                )
            if pos <= 9:
                return (
                    100
                    if league == "bronze"
                    else 200
                    if league == "silver"
                    else 500
                    if league == "gold"
                    else 1000
                    if league == "platinum"
                    else 2000
                )
            return 0

        return {
            "players": [
                {
                    "position": i + 1,
                    "external_id": u["external_id"],
                    "nickname": u["nickname"],
                    "exp": u["eat_coins"],
                    "premium": bool(u["premium"]),
                    "isMe": u["external_id"] == external_id,
                    "reward": get_reward(i),
                }
                for i, u in enumerate(filtered)
            ],
            "myPosition": my_position,
            "myExp": my_exp,
            "myLeague": my_league,
            "myLeagueName": league_names.get(my_league, "БРОНЗА"),
            "myMultiplier": multipliers.get(my_league, 1),
            "hallOfFame": [
                {
                    "position": i + 1,
                    "external_id": u["external_id"],
                    "nickname": u["nickname"],
                    "premium": bool(u["premium"]),
                    "streak": u["streak_days"],
                    "isMe": u["external_id"] == external_id,
                }
                for i, u in enumerate(hall_of_fame)
            ],
        }

    def create_coins_invoice(self, external_id: str, coins: int, stars: int) -> dict:
        """Создать инвойс для покупки монет за Telegram Stars через Bot API."""
        # Проверяем что пользователь существует
        with self._connect() as connection:
            user = connection.execute(
                "SELECT external_id FROM users WHERE external_id = ?", (external_id,)
            ).fetchone()

            if not user:
                raise ValueError("Пользователь не найден")

        # Создаём payload для отслеживания платежа
        payload = f"coins:{coins}:{external_id}"

        # Титул инвойса
        title = f"{coins} EatCoins"
        description = f"Покупка {coins} EatCoins за {stars} Telegram Stars"

        # Возвращаем параметры для создания инвойса
        return {
            "payload": payload,
            "title": title,
            "description": description,
            "stars": stars,
            "coins": coins,
            "external_id": external_id,
        }

    def add_coins(self, external_id: str, amount: int) -> dict:
        """Добавить монеты пользователю."""
        with self._connect() as connection:
            connection.execute(
                "UPDATE users SET eat_coins = eat_coins + ?, updated_at = ? WHERE external_id = ?",
                (amount, self._now_iso(), external_id),
            )
        return self.get_user_snapshot(external_id)

    def can_spin(self, external_id: str) -> bool:
        """
        Проверить, может ли пользователь крутить колесо сегодня.
        Если баланс >= 20 — можно крутить платно всегда (неограниченно).
        Если баланс < 20 — можно крутить бесплатно 1 раз в день (если ещё не крутили).
        """
        today = self._today()
        with self._connect() as connection:
            row = connection.execute(
                "SELECT eat_coins, last_free_spin_date FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()
            if not row:
                return False

            # Проверяем был ли уже спин сегодня
            already_spun = connection.execute(
                "SELECT COUNT(*) as cnt FROM spin_history WHERE user_external_id = ? AND DATE(spun_at) = ?",
                (external_id, today),
            ).fetchone()["cnt"] > 0

            balance = row["eat_coins"]
            last_free = row["last_free_spin_date"] or ""

            # Баланс >= 20 — всегда можно крутить (платно, неограниченно)
            if balance >= 20:
                return True

            # Баланс < 20 — только если ещё не крутили сегодня
            if already_spun:
                return False

            return last_free != today

    def update_privacy(self, external_id: str, in_rating: bool) -> dict:
        """Обновить настройку приватности."""
        with self._connect() as connection:
            # Пробуем добавить колонку если её нет
            try:
                connection.execute(
                    "ALTER TABLE users ADD COLUMN in_rating INTEGER NOT NULL DEFAULT 1"
                )
            except sqlite3.OperationalError:
                pass  # Колонка уже существует

            connection.execute(
                "UPDATE users SET in_rating = ?, updated_at = ? WHERE external_id = ?",
                (1 if in_rating else 0, self._now_iso(), external_id),
            )
        return self.get_user_snapshot(external_id)

    def recalculate_user_nutrition(
        self,
        external_id: str,
        age: int,
        height: float,
        weight: float,
        gender: str,
        goal: str,
        activity: float,
    ) -> dict[str, Any]:
        """Пересчитать дневные калории и макросы по параметрам профиля (как при онбординге)."""
        with self._connect() as connection:
            user = connection.execute(
                "SELECT * FROM users WHERE external_id = ?", (external_id,)
            ).fetchone()
            if not user:
                raise ValueError("User not found")

            payload = OnboardingPayload(
                external_id=external_id,
                telegram_username=user["telegram_username"] or "",
                telegram_first_name=user["telegram_first_name"] or "",
                nickname=user["nickname"],
                age=age,
                height=height,
                weight=weight,
                gender=gender,
                goal=goal,
                activity=float(activity),
                target_weight=float(user["target_weight"]),
            )
            targets = self._calculate_targets(payload)
            now = self._now_iso()
            connection.execute(
                """
                UPDATE users SET
                    age = ?, height = ?, weight = ?, gender = ?, goal = ?, activity = ?,
                    daily_calories = ?, daily_protein = ?, daily_fats = ?, daily_carbs = ?,
                    updated_at = ?
                WHERE external_id = ?
                """,
                (
                    age,
                    height,
                    weight,
                    gender,
                    goal,
                    float(activity),
                    targets["daily_calories"],
                    targets["daily_protein"],
                    targets["daily_fats"],
                    targets["daily_carbs"],
                    now,
                    external_id,
                ),
            )

        return self.get_user_snapshot(external_id)

    def parse_meal_ai(self, text: str) -> dict[str, Any]:
        """Оценить КБЖУ по текстовому описанию блюда (ИИ через OpenRouter, иначе эвристика)."""
        text_clean = (text or "").strip()
        if not text_clean:
            return {"error": "Пустой текст"}

        # Проверяем API ключ
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            # Простая эвристика без ИИ
            return self._parse_meal_heuristic(text_clean)
        
        try:
            import json
            import re
            import urllib.request
            import urllib.error
            
            # Формируем запрос
            prompt_text = (
                "По описанию блюда оцени КБЖУ на всю порцию. Ответь только JSON:\n"
                '{"name":"краткое название","calories":число,"protein":число,'
                '"fats":число,"carbs":число,"weight_g":число,'
                '"category":"breakfast|lunch|dinner|snack"}\n\n'
                f"Описание: {text_clean}"
            )
            
            payload = {
                "model": "anthropic/claude-sonnet-4-20250514",
                "messages": [
                    {
                        "role": "user",
                        "content": prompt_text
                    }
                ],
                "max_tokens": 400
            }
            
            req = urllib.request.Request(
                "https://openrouter.ai/api/v1/chat/completions",
                data=json.dumps(payload).encode('utf-8'),
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                    "HTTP-Referer": "http://localhost:8000",
                    "X-Title": "EathWM"
                },
                method="POST"
            )
            
            with urllib.request.urlopen(req, timeout=30) as response:
                result = json.loads(response.read().decode('utf-8'))
            
            raw = result.get("choices", [{}])[0].get("message", {}).get("content", "")
            raw = re.sub(r"```json|```", "", raw).strip()
            data = json.loads(raw)
            
            for key in ("calories", "protein", "fats", "carbs"):
                data[key] = float(data.get(key, 0))
            data["weight_g"] = int(data.get("weight_g", 100) or 100)
            data["name"] = str(data.get("name", text_clean[:80]))
            if data.get("category") not in ("breakfast", "lunch", "dinner", "snack"):
                data["category"] = "snack"
            return data
            
        except Exception as exc:
            # Fallback на эвристику
            return self._parse_meal_heuristic(text_clean)
    
    def _parse_meal_heuristic(self, text_clean: str) -> dict[str, Any]:
        """Простая эвристика для оценки КБЖУ без ИИ."""
        from datetime import datetime, timezone
        
        lower = text_clean.lower()
        base_kcal = 280.0
        protein, fats, carbs = 18.0, 10.0, 28.0
        if any(
            w in lower
            for w in (
                "салат",
                "овощ",
                "огур",
                "помид",
                "капуст",
            )
        ):
            base_kcal, protein, fats, carbs = 120.0, 4.0, 6.0, 12.0
        elif any(w in lower for w in ("творог", "йогурт", "творож")):
            base_kcal, protein, fats, carbs = 180.0, 20.0, 5.0, 12.0
        elif any(
            w in lower
            for w in (
                "мяс",
                "куриц",
                "говяди",
                "индейк",
                "рыб",
            )
        ):
            base_kcal, protein, fats, carbs = 350.0, 38.0, 14.0, 8.0
        elif any(w in lower for w in ("суп", "борщ", "бульон")):
            base_kcal, protein, fats, carbs = 220.0, 15.0, 8.0, 20.0
        elif any(w in lower for w in ("торт", "пирож", "конфет", "десерт", "шоколад")):
            base_kcal, protein, fats, carbs = 320.0, 4.0, 14.0, 45.0
        hour = datetime.now(tz=timezone.utc).hour
        if 5 <= hour < 11:
            category = "breakfast"
        elif 11 <= hour < 16:
            category = "lunch"
        elif 16 <= hour < 22:
            category = "dinner"
        else:
            category = "snack"
        return {
            "name": text_clean[:80],
            "calories": int(base_kcal),
            "protein": round(protein, 1),
            "fats": round(fats, 1),
            "carbs": round(carbs, 1),
            "weight_g": 250,
            "category": category,
        }

    def analyze_image_ai(self, external_id: str, image_base64: str) -> dict[str, Any]:
        """Анализ фотографии еды через AI (Qwen VL via OpenRouter) - определение КБЖУ по изображению. ТОЛЬКО для Premium."""
        import json
        import re

        # Проверка premium
        snap = self.get_user_snapshot(external_id)
        if not snap:
            raise ValueError("User not found")
        if not snap.get("premium"):
            return {
                "error": "premium_required",
                "ai_analysis": "🔒 Распознавание еды по фото доступно только Premium пользователям.",
                "fallback": True,
                "premium_required": True,
                "name": "",
                "calories": 0,
                "protein": 0,
                "fats": 0,
                "carbs": 0,
                "weight_g": 0,
                "category": "",
            }

        # Кэширование по названию блюда (нормализованному)
        if not hasattr(self, '_dish_cache'):
            self._dish_cache = {}

        # Проверяем, что у нас есть API ключ
        api_key = os.getenv("QWEN_API_KEY")
        if not api_key:
            return {
                "error": "AI API ключ не настроен. Используйте текстовое описание.",
                "fallback": True,
                "name": "Блюдо из фото",
                "calories": 300,
                "protein": 20.0,
                "fats": 12.0,
                "carbs": 30.0,
                "weight_g": 250,
                "category": self._get_meal_category_by_hour(),
            }

        try:
            import urllib.request
            import urllib.error

            image_base64 = (image_base64 or "").strip()
            if image_base64.startswith("data:"):
                image_base64 = image_base64.split(",", 1)[-1]
            if not image_base64:
                raise ValueError("Пустое изображение")

            # Определяем категорию приёма пищи по времени
            category = self._get_meal_category_by_hour()

            # Просим модель сначала точно распознать блюдо, а уже потом оценить КБЖУ.
            prompt_text = (
                "Ты анализируешь фотографию еды для дневника питания.\n"
                "Сначала определи наиболее вероятное конкретное блюдо по изображению, затем оцени КБЖУ.\n"
                "Если на фото несколько компонентов, назови основную комбинацию блюда, например: "
                "\"Курица с рисом\", \"Омлет с овощами\", \"Борщ со сметаной\".\n"
                "Не используй общий ответ \"Блюдо из фото\", если можно назвать еду конкретнее.\n\n"
                "Верни СТРОГО JSON без markdown и пояснений:\n"
                '{"name":"название блюда на русском","calories":число,"protein":число,'
                '"fats":число,"carbs":число,"weight_g":число,"confidence":число}\n\n'
                "ПРАВИЛА:\n"
                "- name: короткое, конкретное, естественное название блюда на русском\n"
                "- calories/protein/fats/carbs: на всю видимую порцию, не на 100 г\n"
                "- weight_g: примерный вес всей видимой порции\n"
                "- confidence: число от 0 до 1\n"
                "- calories ≈ protein*4 + fats*9 + carbs*4 (допустимо умеренное расхождение)\n"
                "- если уверенность низкая, всё равно выбери наиболее вероятное распространённое блюдо\n\n"
                "ПРИМЕРЫ:\n"
                '- {"name":"Борщ с говядиной","calories":180,"protein":10,"fats":8,"carbs":18,"weight_g":320,"confidence":0.78}\n'
                '- {"name":"Курица с рисом","calories":430,"protein":34,"fats":9,"carbs":52,"weight_g":340,"confidence":0.83}\n'
                '- {"name":"Овсянка с ягодами","calories":260,"protein":8,"fats":6,"carbs":43,"weight_g":260,"confidence":0.8}\n'
            )

            vision_models = [
                "meta-llama/llama-3.2-90b-vision-instruct:free",
                "meta-llama/llama-3.2-11b-vision-instruct:free",
                "google/gemma-3-27b-it:free",
                "google/gemma-3-12b-it:free",
                "nvidia/nemotron-nano-12b-v2-vl:free",
            ]

            result = None
            raw = ""
            last_error = ""
            saw_rate_limit = False

            print("[analyze_image_ai] Отправка фото на vision-анализ...")
            print(f"[analyze_image_ai] Размер изображения: {len(image_base64)} bytes")

            for model in vision_models:
                payload = {
                    "model": model,
                    "messages": [
                        {
                            "role": "user",
                            "content": [
                                {
                                    "type": "image_url",
                                    "image_url": {"url": f"data:image/jpeg;base64,{image_base64}"}
                                },
                                {
                                    "type": "text",
                                    "text": prompt_text
                                }
                            ]
                        }
                    ],
                    "max_tokens": 900,
                    "temperature": 0.1,
                }

                print(f"[analyze_image_ai] Пробуем модель: {model}")
                try:
                    req = urllib.request.Request(
                        "https://openrouter.ai/api/v1/chat/completions",
                        data=json.dumps(payload).encode('utf-8'),
                        headers={
                            "Authorization": f"Bearer {api_key}",
                            "Content-Type": "application/json",
                            "HTTP-Referer": "http://localhost:8000",
                            "X-Title": "EathWM"
                        },
                        method="POST"
                    )
                    with urllib.request.urlopen(req, timeout=90) as response:
                        candidate = json.loads(response.read().decode('utf-8'))
                    candidate_raw = candidate.get("choices", [{}])[0].get("message", {}).get("content", "")
                    if candidate_raw is None:
                        candidate_raw = ""
                    if not candidate_raw:
                        candidate_raw = candidate.get("choices", [{}])[0].get("message", {}).get("reasoning", "") or ""
                    candidate_raw = str(candidate_raw).strip()
                    if not candidate_raw:
                        print(f"[analyze_image_ai] Модель {model} вернула пустой ответ, пробуем следующую")
                        continue
                    result = candidate
                    raw = candidate_raw
                    print(f"[analyze_image_ai] Успешный ответ от {model}")
                    break
                except urllib.error.HTTPError as e:
                    error_body = e.read().decode('utf-8') if e.fp else ""
                    last_error = error_body or str(e)
                    if e.code == 429 or "rate limit" in last_error.lower():
                        saw_rate_limit = True
                    print(f"[analyze_image_ai] {model} HTTP {e.code}: {last_error[:300]}")
                except Exception as e:
                    last_error = str(e)
                    print(f"[analyze_image_ai] {model} ошибка: {e}")

            if result is None:
                if saw_rate_limit:
                    print("[analyze_image_ai] Лимит vision-моделей исчерпан, возвращаем fallback")
                    return {
                        "name": "Блюдо из фото",
                        "calories": 300,
                        "protein": 20,
                        "fats": 12,
                        "carbs": 25,
                        "weight_g": 200,
                        "error": "Лимит бесплатных AI-запросов исчерпан. Попробуйте завтра или введите данные вручную.",
                        "rate_limited": True,
                        "fallback": True
                    }
                raise Exception(f"Все vision-модели не сработали. Последняя ошибка: {last_error or 'unknown error'}")

            if raw is None:
                raw = ""

            if raw is None:
                raw = ""
            print(f"[analyze_image_ai] Raw ответ (полный): {raw}")

            if not raw:
                print(f"[analyze_image_ai] Пустой ответ от модели, структура ответа: {json.dumps(result, ensure_ascii=False)[:500]}")
                raise Exception("Пустой ответ от модели")

            # Очищаем ответ от markdown и лишних символов
            raw = re.sub(r"```json\s*", "", raw)
            raw = re.sub(r"```", "", raw)
            raw = raw.strip()

            print(f"[analyze_image_ai] Очищенный текст: {raw}")

            # Парсим JSON — пробуем несколько стратегий
            data = None
            
            # 1. Пробуем распарсить весь текст
            try:
                data = json.loads(raw)
                print(f"[analyze_image_ai] Успешный парсинг (strategy 1)")
            except json.JSONDecodeError:
                # 2. Ищем JSON объект (может быть вложенный)
                pass
            
            if data is None:
                # 2. Ищем JSON с учётом вложенных объектов — ищем первое { и закрывающую пару
                json_match = re.search(r'\{[^{}]*\}', raw, re.DOTALL)
                if json_match:
                    try:
                        data = json.loads(json_match.group())
                        print(f"[analyze_image_ai] Успешный парсинг (strategy 2 — простой объект)")
                    except json.JSONDecodeError:
                        pass

            if data is None:
                # 3. Ищем всё между первым { и последним } (может содержать вложенные объекты)
                start = raw.find('{')
                end = raw.rfind('}')
                if start != -1 and end != -1 and end > start:
                    try:
                        data = json.loads(raw[start:end+1])
                        print(f"[analyze_image_ai] Успешный парсинг (strategy 3 — полный блок)")
                    except json.JSONDecodeError:
                        # 3.5 Пробуем найти JSON с вложенными объеквами через подсчёт скобок
                        print(f"[analyze_image_ai] Strategy 3 не сработала, пробуем smart bracket matching")
                        depth = 0
                        json_start = -1
                        json_end = -1
                        for i, char in enumerate(raw[start:], start):
                            if char == '{':
                                if depth == 0:
                                    json_start = i
                                depth += 1
                            elif char == '}':
                                depth -= 1
                                if depth == 0 and json_start != -1:
                                    json_end = i
                                    break
                        
                        if json_start != -1 and json_end != -1:
                            try:
                                data = json.loads(raw[json_start:json_end+1])
                                print(f"[analyze_image_ai] Успешный парсинг (strategy 3.5 — smart bracket)")
                            except json.JSONDecodeError:
                                pass
            
            if data is None:
                # 4. Пробуем вручную собрать из ключей — ищем в полном тексте
                print(f"[analyze_image_ai] Не удалось распарсить JSON, пробуем ручную сборку")
                name_match = re.search(r'"name"\s*:\s*"([^"]+)"', raw)
                cal_match = re.search(r'"calories"\s*:\s*(\d+\.?\d*)', raw)
                prot_match = re.search(r'"protein"\s*:\s*(\d+\.?\d*)', raw)
                fats_match = re.search(r'"fats"\s*:\s*(\d+\.?\d*)', raw)
                carbs_match = re.search(r'"carbs"\s*:\s*(\d+\.?\d*)', raw)
                weight_match = re.search(r'"weight_g"\s*:\s*(\d+)', raw)
                
                # Если в JSON не нашли, ищем в reasoning тексте
                if not name_match:
                    extracted_name = self._extract_dish_name_from_reasoning(raw)
                    if extracted_name:
                        name_match = re.match(r"(.+)", extracted_name)
                    if not name_match:
                        # Ищем любое слово в кавычках которое похоже на название еды
                        name_match = re.search(r'"([А-ЯЁ][а-яё]+(?:\s+[а-яё]+){0,3})"', raw)
                
                # Ищем КБЖУ — число + ккал/калорий/к
                if not cal_match:
                    cal_match = re.search(r'(\d{2,4})\s*(?:ккал|ккал\.?|калорий|к\b)', raw, re.IGNORECASE)
                if not prot_match:
                    prot_match = re.search(r'(\d+\.?\d*)\s*(?:г\.?\s*)?(?:белок|белк|protein)', raw, re.IGNORECASE)
                if not fats_match:
                    fats_match = re.search(r'(\d+\.?\d*)\s*(?:г\.?\s*)?(?:жир|жиры|fats?)', raw, re.IGNORECASE)
                if not carbs_match:
                    carbs_match = re.search(r'(\d+\.?\d*)\s*(?:г\.?\s*)?(?:углевод|carbs?)', raw, re.IGNORECASE)
                if not weight_match:
                    weight_match = re.search(r'(\d{2,4})\s*(?:г\.?|грамм|вес)', raw, re.IGNORECASE)

                data = {
                    "name": name_match.group(1) if name_match else "Блюдо из фото",
                    "calories": float(cal_match.group(1)) if cal_match else 300,
                    "protein": float(prot_match.group(1)) if prot_match else 20,
                    "fats": float(fats_match.group(1)) if fats_match else 12,
                    "carbs": float(carbs_match.group(1)) if carbs_match else 30,
                    "weight_g": int(weight_match.group(1)) if weight_match else 250,
                }

            print(f"[analyze_image_ai] Результат: {data}")

            # Преобразуем числовые поля
            for key in ("calories", "protein", "fats", "carbs"):
                if key in data:
                    data[key] = float(data[key])
            data["weight_g"] = int(data.get("weight_g", 100) or 100)
            
            data["name"] = self._normalize_ai_dish_name(data.get("name"))
            
            if data.get("category") not in ("breakfast", "lunch", "dinner", "snack"):
                data["category"] = category

            # ВАЛИДАЦИЯ: проверяем что КБЖУ в разумных пределах
            cal = data.get("calories", 0)
            prot = data.get("protein", 0)
            fats = data.get("fats", 0)
            carbs = data.get("carbs", 0)
            weight = data.get("weight_g", 0)
            
            # Расчётная калорийность по формуле: cal ≈ prot*4 + fats*9 + carbs*4
            calculated_cal = prot * 4 + fats * 9 + carbs * 4
            print(f"[analyze_image_ai] Проверка КБЖУ: cal={cal}, calculated={calculated_cal:.0f}")
            
            # Если расхождение > 20%, корректируем
            if cal > 0 and calculated_cal > 0:
                ratio = calculated_cal / cal
                if ratio > 1.3 or ratio < 0.7:
                    print(f"[analyze_image_ai] Расхождение КБЖУ {ratio:.2f}, корректируем")
                    # Масштабируем БЖУ чтобы cal совпал
                    scale = cal / calculated_cal
                    data["protein"] = round(prot * scale, 1)
                    data["fats"] = round(fats * scale, 1)
                    data["carbs"] = round(carbs * scale, 1)
            
            # Округляем значения
            data["calories"] = round(cal)
            data["protein"] = round(data["protein"], 1)
            data["fats"] = round(data["fats"], 1)
            data["carbs"] = round(data["carbs"], 1)
            
            # Проверка на аномалии — калории не должны быть > 3000 для одной порции
            if data["calories"] > 3000:
                print(f"[analyze_image_ai] Аномалия: калории {data['calories']} > 3000, используем fallback")
                data["calories"] = 300
                data["protein"] = 20.0
                data["fats"] = 12.0
                data["carbs"] = 30.0
                data["weight_g"] = 250

            print(f"[analyze_image_ai] Итоговый результат: {data}")
            
            # Сохраняем в кэш по нормализованному названию
            cache_key = data.get("name", "").lower().strip()
            if cache_key:
                self._dish_cache[cache_key] = dict(data)
                print(f"[analyze_image_ai] Сохранено в кэш по '{cache_key}', размер кэша: {len(self._dish_cache)}")
            
            return data
            
        except Exception as exc:
            print(f"[analyze_image_ai] Ошибка: {exc}")
            return {
                "error": f"AI анализ не удался: {exc}",
                "fallback": True,
                "name": "Блюдо из фото",
                "calories": 300,
                "protein": 20.0,
                "fats": 12.0,
                "carbs": 30.0,
                "weight_g": 250,
                "category": self._get_meal_category_by_hour(),
            }

    def _extract_dish_name_from_reasoning(self, raw: str) -> str | None:
        """Вытащить наиболее вероятное название блюда из prose-ответа модели."""
        if not raw:
            return None

        patterns = [
            r'название\s+(?:может\s+быть|будет|блюда:\s*)\s*"([^"]+)"',
            r'можно\s+назвать\s+"([^"]+)"',
            r'название\s*[:—-]\s*"([^"]+)"',
            r'"([А-ЯЁ][А-ЯЁа-яё\s\-]{3,60})"',
        ]
        for pattern in patterns:
            match = re.search(pattern, raw, re.IGNORECASE)
            if match:
                candidate = self._normalize_ai_dish_name(match.group(1))
                if candidate != "Блюдо из фото":
                    return candidate

        food_phrase = re.search(
            r'([А-ЯЁ][а-яё]+(?:\s+[а-яё]+){0,5}\s+(?:суп|борщ|каша|салат|паста|пицца|курица|говядина|свинина|рыба|омлет|плов|пюре|котлета|тефтели|фарш|пирог|пельмени|вареники|шаурма|лаваш|ролл|суши|лапша|макароны|рис|гречка|овощи|ягодами|торт|печенье|блины|сырники|творог|смузи|сок|напиток|компот|кисель|бульон|уха|солянка|окрошка|винегрет|оливье|гарнир|подлива|десерт|мороженое))',
            raw,
            re.IGNORECASE,
        )
        if food_phrase:
            candidate = self._normalize_ai_dish_name(food_phrase.group(1))
            if candidate != "Блюдо из фото":
                return candidate

        return None

    def _normalize_ai_dish_name(self, value: Any) -> str:
        """Нормализовать название блюда от AI и сохранить конкретику, если модель ответила неидеально."""
        raw_name = str(value or "").strip()
        if not raw_name:
            return "Блюдо из фото"

        cleaned = raw_name.replace("_", " ")
        cleaned = re.sub(r"[\"'`]+", "", cleaned)
        cleaned = re.sub(r"\s+", " ", cleaned).strip(" .,:;!?-")
        lowered = cleaned.lower()

        generic_names = {
            "food",
            "dish",
            "meal",
            "plate of food",
            "food dish",
            "блюдо",
            "еда",
            "прием пищи",
            "блюдо из фото",
        }
        if lowered in generic_names:
            return "Блюдо из фото"

        english_map = {
            "caesar": "Салат Цезарь",
            "caesar salad": "Салат Цезарь",
            "greek salad": "Греческий салат",
            "chicken with rice": "Курица с рисом",
            "fried chicken": "Жареная курица",
            "omelette": "Омлет",
            "omelet": "Омлет",
            "oatmeal": "Овсянка",
            "porridge": "Каша",
            "borscht": "Борщ",
            "pilaf": "Плов",
            "pasta": "Паста",
            "carbonara": "Паста карбонара",
            "pasta carbonara": "Паста карбонара",
            "shawarma": "Шаурма",
            "sushi": "Суши",
            "pizza": "Пицца",
            "burger": "Бургер",
            "salmon": "Лосось",
            "steak": "Стейк",
            "soup": "Суп",
            "salad": "Салат",
            "rice": "Рис",
            "buckwheat": "Гречка",
            "pancakes": "Блины",
        }
        if lowered in english_map:
            return english_map[lowered]

        if re.search(r"[A-Za-z]", cleaned):
            for english_name, russian_name in english_map.items():
                if english_name in lowered:
                    return russian_name

        cleaned = re.sub(r"^[\d\W]+|[\d\W]+$", "", cleaned, flags=re.UNICODE)
        cleaned = re.sub(r"\s+", " ", cleaned).strip()

        if not cleaned:
            return "Блюдо из фото"

        if re.match(r"^[А-ЯЁа-яё\s\-]{2,60}$", cleaned):
            return cleaned[:60]

        return "Блюдо из фото"

    def parse_food_ai(self, external_id: str, text: str) -> dict[str, Any]:
        """AI-распознавание еды по тексту: определение КБЖУ. ТОЛЬКО для Premium."""
        import json
        import re

        # Проверка premium
        snap = self.get_user_snapshot(external_id)
        if not snap:
            raise ValueError("User not found")
        if not snap.get("premium"):
            return {
                "error": "premium_required",
                "ai_analysis": "🔒 AI-распознавание еды доступно только Premium пользователям.",
                "fallback": True,
                "premium_required": True,
                "name": text,
                "calories": 0,
                "protein": 0,
                "fats": 0,
                "carbs": 0,
            }

        # Проверяем, что у нас есть API ключ
        api_key = os.getenv("QWEN_API_KEY")
        if not api_key:
            return {
                "error": "AI API ключ не настроен",
                "name": text,
                "calories": 0,
                "protein": 0,
                "fats": 0,
                "carbs": 0,
            }
        
        try:
            import urllib.request
            import urllib.error
            
            # Определяем категорию приёма пищи по времени
            category = self._get_meal_category_by_hour()

            prompt_text = (
                "Ты эксперт по распознаванию еды и нутрициолог.\n"
                "Твоя задача — проанализировать описание блюда.\n\n"
                "Инструкции:\n"
                "1. Определи максимально точное название блюда (если есть несколько возможных, дай основной вариант + альтернативные варианты).\n"
                "2. Раздели на компоненты / ингредиенты.\n"
                "3. Оцени приблизительный вес каждого компонента (в граммах).\n"
                "4. Если не уверен в точности — отметь 'approx'.\n\n"
                "ОТВЕЧАЙ ТОЛЬКО НА РУССКОМ ЯЗЫКЕ.\n"
                "Ответь ТОЛЬКО JSON в формате (без markdown, без дополнительных символов):\n"
                '{"name":"точное название блюда на русском","calories":число,"protein":число,"fats":число,"carbs":число}\n'
                f'Пример: {{"name":"Овсянка с мёдом и бананом","calories":250,"protein":6,"fats":8,"carbs":40}}\n'
                f'Описание еды: "{text}"\n'
                f'Категория приёма пищи: {category}. Не добавляй никакой текст кроме JSON.'
            )
            
            payload = {
                "model": "google/gemma-3-27b-it:free",
                "messages": [
                    {
                        "role": "user",
                        "content": prompt_text
                    }
                ],
                "max_tokens": 500,
                "temperature": 0.1
            }
            
            # Список моделей для fallback
            models_to_try = [
                "google/gemma-3-27b-it:free",
                "google/gemma-3-12b-it:free",
                "meta-llama/llama-3.3-70b-instruct:free",
                "microsoft/phi-3-medium-128k-instruct:free",
                "nvidia/nemotron-4-72b:free",
            ]
            
            print(f"[parse_food_ai] Отправка текста на AI анализ: {text}")

            result = None
            last_error = None
            
            for model in models_to_try:
                payload["model"] = model
                req = urllib.request.Request(
                    "https://openrouter.ai/api/v1/chat/completions",
                    data=json.dumps(payload).encode('utf-8'),
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json",
                        "HTTP-Referer": "http://localhost:8000",
                        "X-Title": "EathWM"
                    },
                    method="POST"
                )
                
                try:
                    with urllib.request.urlopen(req, timeout=60) as response:
                        result = json.loads(response.read().decode('utf-8'))
                    print(f"[parse_food_ai] Успешный ответ от {model}")
                    break
                except urllib.error.HTTPError as e:
                    error_body = e.read().decode('utf-8') if e.fp else ""
                    # Rate limit (429) — пробуем следующую
                    if e.code == 429:
                        print(f"[parse_food_ai] {model} rate-limited, пробуем следующую...")
                        last_error = f"Rate limit на всех моделях"
                        continue
                    else:
                        print(f"[parse_food_ai] HTTP Error {e.code} от {model}: {error_body[:200]}")
                        last_error = f"HTTP Error {e.code}: {error_body[:200]}"
                        continue
                except Exception as e:
                    print(f"[parse_food_ai] Network error: {e}")
                    last_error = str(e)
                    continue
            
            if result is None:
                raise Exception(f"Все модели недоступны: {last_error}")
            
            raw = result.get("choices", [{}])[0].get("message", {}).get("content", "")
            if raw is None:
                raw = ""
            if not raw:
                raw = result.get("choices", [{}])[0].get("message", {}).get("reasoning", "") or ""
            print(f"[parse_food_ai] Raw ответ: {raw[:500]}")

            if not raw:
                raise Exception("Пустой ответ от модели")

            # Очищаем ответ от markdown
            raw = re.sub(r"```json\s*", "", raw)
            raw = re.sub(r"```", "", raw)
            raw = raw.strip()
            
            # Парсим JSON — несколько стратегий
            data = None

            # 1. Пробуем распарсить весь текст
            try:
                data = json.loads(raw)
                print(f"[parse_food_ai] Успешный парсинг (strategy 1)")
            except json.JSONDecodeError:
                pass

            # 2. Ищем JSON между { и }
            if data is None:
                json_match = re.search(r'\{[^{}]*\}', raw, re.DOTALL)
                if json_match:
                    try:
                        data = json.loads(json_match.group())
                        print(f"[parse_food_ai] Успешный парсинг (strategy 2)")
                    except json.JSONDecodeError:
                        pass

            # 3. Smart bracket matching
            if data is None:
                start = raw.find('{')
                end = raw.rfind('}')
                if start != -1 and end != -1 and end > start:
                    try:
                        data = json.loads(raw[start:end+1])
                        print(f"[parse_food_ai] Успешный парсинг (strategy 3)")
                    except json.JSONDecodeError:
                        pass

            # 4. Ручная сборка из ключей
            if data is None:
                print(f"[parse_food_ai] Ручная сборка из ключей")
                name_match = re.search(r'"name"\s*:\s*"([^"]+)"', raw)
                cal_match = re.search(r'"calories"\s*:\s*(\d+\.?\d*)', raw)
                prot_match = re.search(r'"protein"\s*:\s*(\d+\.?\d*)', raw)
                fats_match = re.search(r'"fats"\s*:\s*(\d+\.?\d*)', raw)
                carbs_match = re.search(r'"carbs"\s*:\s*(\d+\.?\d*)', raw)

                data = {
                    "name": name_match.group(1) if name_match else text,
                    "calories": float(cal_match.group(1)) if cal_match else 0,
                    "protein": float(prot_match.group(1)) if prot_match else 0,
                    "fats": float(fats_match.group(1)) if fats_match else 0,
                    "carbs": float(carbs_match.group(1)) if carbs_match else 0,
                }
            
            # Преобразуем числовые поля
            for key in ("calories", "protein", "fats", "carbs"):
                data[key] = float(data.get(key, 0))
            
            data["name"] = str(data.get("name", text))
            data["category"] = category
            
            return data
            
        except Exception as exc:
            print(f"[parse_food_ai] Ошибка: {exc}")
            return {
                "error": f"AI анализ не удался: {exc}",
                "name": text,
                "calories": 0,
                "protein": 0,
                "fats": 0,
                "carbs": 0,
            }

    def _get_meal_category_by_hour(self) -> str:
        """Определить категорию приёма пищи по текущему часу."""
        hour = datetime.now(tz=timezone.utc).hour
        if 5 <= hour < 11:
            return "breakfast"
        elif 11 <= hour < 16:
            return "lunch"
        elif 16 <= hour < 22:
            return "dinner"
        else:
            return "snack"

    def analyze_progress_ai(self, external_id: str) -> dict[str, Any]:
        """ИИ аналитика прогресса пользователя по весу и питанию (Qwen via OpenRouter)."""
        import json
        import re
        import urllib.request
        import urllib.error
        
        snap = self.get_user_snapshot(external_id)
        if not snap:
            return {"error": "Пользователь не найден"}
        
        # Проверяем API ключ Qwen
        api_key = os.getenv("QWEN_API_KEY")
        if not api_key:
            # Возвращаем базовую аналитику без AI
            print(f"[analyze_progress_ai] API ключ не найден, используем fallback")
            return self._generate_basic_progress_analysis(snap)
        
        try:
            # Собираем данные для анализа
            weights = snap.get("weights") or []
            meals = snap.get("meals") or []
            
            # Группируем приёмы пищи по дням
            meals_by_day = {}
            for meal in meals:
                date = meal.get("consumed_at", "")[:10]
                if date not in meals_by_day:
                    meals_by_day[date] = []
                meals_by_day[date].append(meal)
            
            # Считаем калории по дням
            daily_calories = {}
            for date, day_meals in meals_by_day.items():
                total = sum(m.get("calories", 0) for m in day_meals)
                daily_calories[date] = total
            
            # Формируем контекст для AI
            context = {
                "current_weight": snap.get("weight"),
                "target_weight": snap.get("targetWeight"),
                "height": snap.get("height"),
                "age": snap.get("age"),
                "gender": "Мужской" if snap.get("gender") == "M" else "Женский",
                "activity": "Нет физической активности" if snap.get("activity") == 1.2 else "Активность есть",
                "daily_calorie_goal": snap.get("dailyCalories"),
                "weight_history": weights[-14:] if len(weights) >= 14 else weights,
                "meal_history": list(daily_calories.items())[-14:],
            }
            
            # Формируем запрос
            prompt_text = (
                "Ты — персональный ИИ-помощник по питанию и прогрессу. "
                "Проанализируй данные пользователя и дай развёрнутую аналитику.\n\n"
                f"Данные пользователя:\n{json.dumps(context, ensure_ascii=False, indent=2)}\n\n"
                "Структурируй ответ в формате Markdown:\n"
                "### Анализ прогресса\n\n"
                "Привет! Давайте посмотрим, как идут дела с достижением вашей цели по весу.\n\n"
                "Текущее состояние:\n"
                "- Рост, возраст, пол, активность\n"
                "- Текущий вес (отметь, если есть аномалии в данных)\n\n"
                "Целевой вес и дневная цель по калориям\n\n"
                "Динамика и питание:\n"
                "- Анализ последних 14 дней\n"
                "- Записи о питании (какие дни были записаны, сколько ккал)\n"
                "- Сравнение с дневной целью\n\n"
                "Ориентировочная оценка:\n"
                "- Оценка текущего состояния\n"
                "- Выявление проблем (недостаток данных, дефицит/профицит калорий)\n\n"
                "Прогноз:\n"
                "- Прогноз достижения цели\n"
                "- Факторы, влияющие на прогресс\n\n"
                "Рекомендации:\n"
                "- Что скорректировать в питании\n"
                "- Мотивирующее заключение"
            )
            
            # Используем модель Qwen через OpenRouter
            payload = {
                "model": "qwen/qwen-2.5-vl-72b-instruct",
                "messages": [
                    {
                        "role": "user",
                        "content": prompt_text
                    }
                ],
                "max_tokens": 1500
            }
            
            print(f"[analyze_progress_ai] Отправка запроса к OpenRouter (Qwen)...")
            print(f"[analyze_progress_ai] API ключ: {api_key[:20]}...")
            print(f"[analyze_progress_ai] Payload size: {len(json.dumps(payload))} bytes")
            
            req = urllib.request.Request(
                "https://openrouter.ai/api/v1/chat/completions",
                data=json.dumps(payload).encode('utf-8'),
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                    "HTTP-Referer": "http://localhost:8000",
                    "X-Title": "EathWM"
                },
                method="POST"
            )
            
            try:
                with urllib.request.urlopen(req, timeout=60) as response:
                    result = json.loads(response.read().decode('utf-8'))
                print(f"[analyze_progress_ai] Успешный ответ от OpenRouter")
            except urllib.error.HTTPError as e:
                error_body = e.read().decode('utf-8') if e.fp else ""
                print(f"[analyze_progress_ai] HTTP Error {e.code}: {error_body}")
                raise Exception(f"HTTP Error {e.code}: {error_body}")
            
            analysis_text = result.get("choices", [{}])[0].get("message", {}).get("content", "")
            
            return {
                "analysis": analysis_text,
                "ai_generated": True,
                "context": context,
            }
            
        except Exception as exc:
            print(f"[analyze_progress_ai] Ошибка: {exc}")
            # Fallback при ошибке AI
            return {
                "error": f"AI анализ не удался: {exc}",
                **self._generate_basic_progress_analysis(snap)
            }
    
    def _generate_basic_progress_analysis(self, snap: dict) -> dict[str, Any]:
        """Базовая аналитика прогресса без AI (fallback)."""
        from datetime import datetime, timezone
        
        weights = snap.get("weights") or []
        meals = snap.get("meals") or []
        
        # Группируем приёмы пищи по дням
        meals_by_day = {}
        for meal in meals:
            date = meal.get("consumed_at", "")[:10]
            if date not in meals_by_day:
                meals_by_day[date] = []
            meals_by_day[date].append(meal)
        
        # Считаем калории по дням
        daily_calories = {}
        for date, day_meals in meals_by_day.items():
            total = sum(m.get("calories", 0) for m in day_meals)
            daily_calories[date] = total
        
        current_weight = float(snap.get("weight", 0))
        target_weight = float(snap.get("targetWeight", 0))
        
        # Проверка на аномалии веса
        weight_anomaly = current_weight < 30 or current_weight > 200
        
        analysis = "### Анализ прогресса\n\n"
        analysis += "Привет! Давайте посмотрим, как идут дела с достижением вашей цели по весу.\n\n"
        
        analysis += "**Текущее состояние**:\n\n"
        analysis += f"- Рост: {snap.get('height', '—')} см\n"
        analysis += f"- Возраст: {snap.get('age', '—')} лет\n"
        analysis += f"- Пол: {'Мужской' if snap.get('gender') == 'M' else 'Женский'}\n"
        analysis += f"- Активность: {'Есть физическая активность' if snap.get('activity', 1.2) > 1.2 else 'Нет физической активности'}\n"
        
        if weight_anomaly:
            analysis += f"- Текущий вес: {current_weight} кг (⚠️ похоже на ошибку в данных)\n"
        else:
            analysis += f"- Текущий вес: {current_weight} кг\n"
        
        analysis += f"\n**Целевой вес**: {target_weight} кг\n"
        analysis += f"**Дневная цель по калориям**: {snap.get('dailyCalories', '—')} ккал\n\n"
        
        analysis += "**Динамика и питание**:\n\n"
        
        if len(weights) < 2:
            analysis += "Пока недостаточно данных о весе для анализа динамики.\n\n"
        else:
            sorted_weights = sorted(weights, key=lambda x: x.get("date", ""))
            first_weight = float(sorted_weights[0].get("weight", 0))
            last_weight = float(sorted_weights[-1].get("weight", 0))
            weight_change = last_weight - first_weight
            direction = "набор" if weight_change > 0 else "снижение" if weight_change < 0 else "стабильность"
            analysis += f"За последний период вес изменился на {weight_change:+.1f} кг ({direction}).\n\n"
        
        if not daily_calories:
            analysis += "Записей о питании пока нет.\n\n"
        else:
            analysis += f"За последние 14 дней у вас есть {len(daily_calories)} записи о питании:\n"
            for date, calories in sorted(daily_calories.items())[-5:]:
                analysis += f"- {date}: {calories} ккал\n"
            analysis += "\n"
            
            avg_calories = sum(daily_calories.values()) / len(daily_calories) if daily_calories else 0
            daily_goal = snap.get("dailyCalories", 0)
            if daily_goal:
                diff = avg_calories - daily_goal
                if diff > 0:
                    analysis += f"В среднем вы потребляете на {diff:+.0f} ккал больше дневной цели.\n"
                elif diff < 0:
                    analysis += f"В среднем вы потребляете на {diff:+.0f} ккал меньше дневной цели (дефицит).\n"
                else:
                    analysis += "Вы точно следуете дневной цели по калориям.\n"
        
        analysis += "\n**Ориентировочная оценка**:\n\n"
        
        goal_type = "набора" if target_weight > current_weight else "снижения" if target_weight < current_weight else "поддержания"
        analysis += f"Ваша цель — {goal_type} веса.\n"
        
        if weight_anomaly:
            analysis += "⚠️ Обнаружена аномалия в данных о весе. Проверьте корректность значений.\n\n"
        else:
            analysis += "Данные о весе выглядят корректно.\n\n"
        
        analysis += "**Прогноз**:\n\n"
        if len(weights) < 3:
            analysis += "Недостаточно данных для точного прогноза. Продолжайте регулярно взвешиваться.\n\n"
        else:
            analysis += "Продолжайте отслеживать прогресс для более точного прогноза.\n\n"
        
        analysis += "**Рекомендации**:\n\n"
        if goal_type == "набора" and daily_calories:
            avg = sum(daily_calories.values()) / len(daily_calories)
            if avg < daily_goal:
                analysis += "- Увеличьте калорийность рациона для достижения цели по набору веса.\n"
        elif goal_type == "снижения" and daily_calories:
            avg = sum(daily_calories.values()) / len(daily_calories)
            if avg > daily_goal:
                analysis += "- Снизьте калорийность рациона для достижения цели по снижению веса.\n"
        
        analysis += "- Продолжайте регулярно записывать приёмы пищи.\n"
        analysis += "- Взвешивайтесь хотя бы 2-3 раза в неделю.\n"
        analysis += "\nДвигаться к цели по весу – это увлекательный путь. Ваша внимательность к питанию и регулярный контроль уже являются отличным началом!\n"
        
        return {
            "analysis": analysis,
            "ai_generated": False,
            "weight_anomaly": weight_anomaly,
        }

    def forecast_weight_goal(self, external_id: str) -> dict[str, Any]:
        """AI прогноз достижения целевого веса через OpenRouter — ТОЛЬКО для Premium."""

        snap = self.get_user_snapshot(external_id)
        if not snap:
            raise ValueError("User not found")

        # Проверка premium
        if not snap.get("premium"):
            return {
                "error": "premium_required",
                "ai_analysis": "🔒 Эта функция доступна только Premium пользователям.",
                "weeks_to_goal": 0,
                "forecast_date": self._today(),
                "fallback": True,
                "premium_required": True,
            }

        current = float(snap.get("weight", 0))
        target = float(snap.get("targetWeight", 0))
        weights = snap.get("weights") or []

        # Собираем данные для AI
        user_data = {
            "текущий_вес": f"{current} кг",
            "целевой_вес": f"{target} кг",
            "цель": snap.get("goal", "не указана"),
            "пол": snap.get("gender", "не указан"),
            "возраст": snap.get("age", "не указан"),
            "рост": f"{snap.get('height', 0)} см",
            "дневная_норма_калорий": f"{snap.get('dailyCalories', 0)} ккал",
            "активность": snap.get("activity", "не указана"),
        }

        # История веса
        weight_history_str = "Нет данных"
        if weights:
            sorted_w = sorted(weights, key=lambda x: x.get("date", ""))
            weight_history_str = "\n".join([
                f"  - {w['date']}: {w['weight']} кг"
                for w in sorted_w[-10:]  # Последние 10 записей
            ])

        # Математический расчёт для fallback
        diff_total = abs(current - target)
        weekly_rate = 0.5
        if len(weights) >= 2:
            first = sorted_w[0]
            last = sorted_w[-1]
            try:
                d0 = datetime.fromisoformat(first["date"]).date()
                d1 = datetime.fromisoformat(last["date"]).date()
                days = max(1, (d1 - d0).days)
                delta_w = abs(float(last["weight"]) - float(first["weight"]))
                if delta_w > 0.05:
                    weekly_rate = max(0.05, (delta_w / days) * 7)
            except Exception:
                pass

        math_weeks = int(max(1, round(diff_total / weekly_rate))) if diff_total >= 0.3 else 0
        math_date = (datetime.now(tz=timezone.utc).date() + timedelta(weeks=math_weeks)).isoformat() if math_weeks > 0 else self._today()

        # Если цель почти достигнута — всё равно вызываем AI для рекомендаций
        # (убираем fallback, даём AI проанализировать ситуацию)
        if diff_total < 0.3:
            print(f"[weight_forecast] Цель почти достигнута (разница: {diff_total:.2f} кг), но запрашиваем AI-рекомендации")
            # Не возвращаем fallback — продолжаем к AI-запросу ниже

        # Формируем промпт для AI — персональный фитнес-тренер
        prompt = (
            "Ты — опытный фитнес-тренер и нутрициолог с 15-летним стажем. "
            "Твоя задача — проанализировать данные клиента и дать точный, мотивирующий прогноз.\n\n"
            f"ДАННЫЕ КЛИЕНТА:\n"
            f"- Пол: {user_data['пол']}\n"
            f"- Возраст: {user_data['возраст']} лет\n"
            f"- Рост: {user_data['рост']}\n"
            f"- Текущий вес: {user_data['текущий_вес']}\n"
            f"- Целевой вес: {user_data['целевой_вес']}\n"
            f"- Цель: {user_data['цель']}\n"
            f"- Дневная норма калорий: {user_data['дневная_норма_калорий']}\n"
            f"- Уровень активности: {user_data['активность']}\n\n"
            f"ИСТОРИЯ ВЗВЕШИВАНИЙ (последние записи):\n{weight_history_str}\n\n"
            f"МАТЕМАТИЧЕСКАЯ ОЦЕНКА (для справки): {math_weeks} нед., дата: {math_date}\n\n"
            "ЗАДАЧА:\n"
            "1. Проанализируй динамику веса по истории\n"
            "2. Оцени, реалистична ли математическая оценка\n"
            "3. Дай СВОЙ экспертный прогноз — через сколько недель/дней клиент достигнет цели\n"
            "4. Дай 2-3 конкретных рекомендации по питанию и тренировкам\n"
            "5. Мотивируй клиента, но будь честным про сложности\n\n"
            "ОТВЕТЬ НА РУССКОМ ЯЗЫКЕ в таком формате:\n\n"
            "📊 АНАЛИЗ ДИНАМИКИ:\n"
            "(2-3 предложения про тренд веса)\n\n"
            "📅 ПРОГНОЗ:\n"
            "(точная оценка — через сколько недель/дней, к какой дате)\n\n"
            "💡 РЕКОМЕНДАЦИИ:\n"
            "(2-3 конкретных совета)\n\n"
            "🔥 МОТИВАЦИЯ:\n"
            "(1-2 предложения поддержки)\n\n"
            "Будь конкретным, профессиональным и честным. Не давай общих советов."
        )

        api_key = os.getenv("QWEN_API_KEY", "")
        if not api_key:
            return {
                "ai_analysis": f"⚠️ API ключ не настроен. Математический прогноз: ~{math_weeks} нед.\n{self._math_advice(weekly_rate, math_weeks)}",
                "weeks_to_goal": math_weeks,
                "forecast_date": math_date,
                "fallback": True,
            }

        # Список моделей (текстовые, бесплатные — актуальные на апрель 2026)
        # Приоритет: модели с наименьшим rate limiting и стабильным ответом
        models = [
            "nvidia/nemotron-nano-12b-v2-vl:free",      # Nemotron Nano 12B — стабильный (апр 2026)
            "nvidia/nemotron-4-72b:free",               # Nemotron 72B — мощный альтернатива
            "openai/gpt-4o-mini:free",                  # GPT-4o Mini — надёжный (если есть free tier)
            "microsoft/phi-3-medium-128k-instruct:free", # Phi-3 Medium — хороший для русского
        ]

        result_text = None
        for model in models:
            payload = {
                "model": model,
                "messages": [
                    {"role": "system", "content": "Ты — профессиональный фитнес-тренер. Отвечай на русском языке."},
                    {"role": "user", "content": prompt}
                ],
                "max_tokens": 1500,
                "temperature": 0.7,
            }

            req = urllib.request.Request(
                "https://openrouter.ai/api/v1/chat/completions",
                data=json.dumps(payload).encode('utf-8'),
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                    "HTTP-Referer": "http://localhost:8000",
                    "X-Title": "EathWM"
                },
                method="POST"
            )

            try:
                with urllib.request.urlopen(req, timeout=60) as response:
                    result = json.loads(response.read().decode('utf-8'))
                
                # Извлекаем контент из ответа (проверяем разные поля)
                choice = result.get("choices", [{}])[0]
                message = choice.get("message", {})
                result_text = message.get("content") or message.get("reasoning") or ""
                
                # Если есть delta (streaming mode), используем его
                if not result_text and "delta" in choice:
                    result_text = choice["delta"].get("content", "")
                
                # Логируем структуру для отладки
                if not result_text:
                    print(f"[weight_forecast] Структура ответа {model}: {json.dumps(result, ensure_ascii=False)[:300]}")
                
                if result_text and len(result_text.strip()) > 10:
                    print(f"[weight_forecast] Успех с моделью: {model} (длина: {len(result_text)} символов)")
                    break
                print(f"[weight_forecast] Пустой/короткий ответ от {model}")
            except urllib.error.HTTPError as e:
                error_body = e.read().decode('utf-8') if e.fp else ""
                print(f"[weight_forecast] {model} ошибка {e.code}: {error_body[:200]}")
            except Exception as e:
                print(f"[weight_forecast] {model} исключение: {e}")

        if not result_text:
            # Fallback — математический расчёт
            return {
                "ai_analysis": f"⚠️ AI временно недоступн. Математический прогноз: ~{math_weeks} нед.\n{self._math_advice(weekly_rate, math_weeks)}",
                "weeks_to_goal": math_weeks,
                "forecast_date": math_date,
                "fallback": True,
            }

        # Очистка ответа от markdown
        result_text = re.sub(r"```.*?```", "", result_text, flags=re.DOTALL)
        result_text = result_text.strip()

        return {
            "ai_analysis": result_text,
            "weeks_to_goal": math_weeks,
            "forecast_date": math_date,
            "fallback": False,
        }

    def _math_advice(self, weekly_rate: float, weeks: int) -> str:
        """Совет для fallback (математический прогноз)."""
        if weekly_rate < 0.3:
            return "Темп плавный — это здорово. Продолжайте в том же духе!"
        elif weekly_rate < 0.7:
            return "Оптимальный темп снижения/набора. Следуйте плану."
        else:
            return "Темп высокий — следите за самочувствием и не форсируйте."

    def deep_ai_analysis(self, external_id: str) -> dict[str, Any]:
        """
        ГЛУБОКИЙ AI-АНАЛИЗ за 14 дней — персональный разбор привычек и паттернов питания.
        Один запрос в OpenRouter, мощный промпт, разворот на 360°.
        """
        snap = self.get_user_snapshot(external_id)
        if not snap:
            raise ValueError("User not found")

        # === Собираем данные за 14 дней ===
        import sqlite3
        
        cutoff = (datetime.now(tz=timezone.utc) - timedelta(days=14)).isoformat()

        with self._connect() as conn:
            # Записи питания (meal_entries — каждая строка = один продукт)
            meals = conn.execute(
                """SELECT id, user_external_id, food_id, meal_category, quantity, calories, protein, fats, carbs, consumed_at
                   FROM meal_entries
                   WHERE user_external_id = ? AND consumed_at >= ?
                   ORDER BY consumed_at DESC""",
                (external_id, cutoff)
            ).fetchall()

            # Записи воды
            water = conn.execute(
                """SELECT id, amount_ml, consumed_at
                   FROM water_entries
                   WHERE user_external_id = ? AND consumed_at >= ?
                   ORDER BY consumed_at DESC""",
                (external_id, cutoff)
            ).fetchall()

            # Записи веса
            weights = conn.execute(
                """SELECT id, weight, recorded_at
                   FROM weight_history
                   WHERE user_external_id = ? AND recorded_at >= ?
                   ORDER BY recorded_at ASC""",
                (external_id, cutoff)
            ).fetchall()

            # Стрик
            streak = snap.get("streak_days", 0)
            best_streak = snap.get("best_streak", 0)

        # === Формируем данные для AI ===
        meals_summary = []
        if meals:
            daily_data = {}
            for m in meals:
                d = m["consumed_at"][:10]  # YYYY-MM-DD
                if d not in daily_data:
                    daily_data[d] = {"meals": [], "total_cal": 0, "total_p": 0, "total_f": 0, "total_c": 0, "by_category": {}}
                
                cat = m["meal_category"]
                daily_data[d]["by_category"].setdefault(cat, {"items": [], "calories": 0})
                daily_data[d]["by_category"][cat]["items"].append({
                    "food_id": m["food_id"],
                    "quantity": m["quantity"],
                    "calories": m["calories"] or 0,
                })
                daily_data[d]["by_category"][cat]["calories"] += m["calories"] or 0
                
                daily_data[d]["total_cal"] += m["calories"] or 0
                daily_data[d]["total_p"] += m["protein"] or 0
                daily_data[d]["total_f"] += m["fats"] or 0
                daily_data[d]["total_c"] += m["carbs"] or 0

            for date in sorted(daily_data.keys()):
                dd = daily_data[date]
                categories = []
                for cat_name, cat_data in dd["by_category"].items():
                    categories.append({
                        "category": cat_name,
                        "calories": cat_data["calories"],
                        "items_count": len(cat_data["items"]),
                    })
                meals_summary.append({
                    "date": date,
                    "categories": categories,
                    "total_calories": round(dd["total_cal"]),
                    "total_protein": round(dd["total_p"], 1),
                    "total_fats": round(dd["total_f"], 1),
                    "total_carbs": round(dd["total_c"], 1),
                })

        water_summary = [{"date": w["consumed_at"][:10], "amount_ml": w["amount_ml"]} for w in water]
        weight_summary = [{"date": w["recorded_at"][:10], "weight": w["weight"]} for w in weights]

        # === Считаем статистику ===
        days_count = len(meals_summary)
        avg_cal = sum(m["total_calories"] for m in meals_summary) / days_count if days_count else 0
        avg_p = sum(m["total_protein"] for m in meals_summary) / days_count if days_count else 0
        avg_f = sum(m["total_fats"] for m in meals_summary) / days_count if days_count else 0
        avg_c = sum(m["total_carbs"] for m in meals_summary) / days_count if days_count else 0
        daily_goal = snap.get("dailyCalories", 0)
        cal_diff = avg_cal - daily_goal if daily_goal else 0

        # === Формируем JSON данные для промпта ===
        data_json = json.dumps({
            "user_profile": {
                "пол": snap.get("gender", "не указан"),
                "возраст": snap.get("age", "не указан"),
                "рост": f"{snap.get('height', 0)} см",
                "текущий_вес": f"{snap.get('weight', 0)} кг",
                "целевой_вес": f"{snap.get('targetWeight', 0)} кг",
                "цель": snap.get("goal", "не указана"),
                "активность": snap.get("activity", "не указана"),
                "дневная_норма_калорий": daily_goal,
            },
            "streak": {
                "текущий_стрик": streak,
                "лучший_стрик": best_streak,
            },
            "period": "14 дней",
            "days_with_data": days_count,
            "averages": {
                "калории": round(avg_cal),
                "белки": round(avg_p, 1),
                "жиры": round(avg_f, 1),
                "углеводы": round(avg_c, 1),
                "отклонение_от_цели": round(cal_diff),
            },
            "weight_history": weight_summary[-7:],
            "daily_meals": meals_summary[-14:],
            "water_intake_ml": water_summary[-7:],
        }, ensure_ascii=False)

        # === МОЩНЫЙ ПРОМПТ — думай, анализируй, давай глубину ===
        prompt = (
            "Ты — элитный нутрициолог и поведенческий психолог с 20-летним опытом. "
            "Твоя задача — НЕ просто перечислить данные, а ГЛУБОКО ПРОАНАЛИЗИРОВАТЬ паттерны, "
            "найти скрытые привычки, связи и дать трансформирующий разбор.\n\n"
            "ИНСТРУКЦИЯ АНАЛИЗА:\n"
            "1. ДУМАЙ пошагово — найди закономерности в данных\n"
            "2. ИЩИ связи между питанием, весом, самочувствием\n"
            "3. ОПРЕДЕЛИ 2-3 ключевых паттерна (хороших и плохих)\n"
            "4. ДАЙ честную, но поддерживающую оценку\n"
            "5. ПРЕДЛОЖИ конкретные изменения с приоритетами\n\n"
            f"ДАННЫЕ ПОЛЬЗОВАТЕЛЯ (JSON):\n{data_json}\n\n"
            "ОБЯЗАТЕЛЬНАЯ СТРУКТУРА ОТВЕТА:\n\n"
            "🔬 ГЛУБОКИЙ АНАЛИЗ\n"
            "(3-4 абзаца: что ты видишь, какие паттерны, связи, что удивило)\n\n"
            "📊 КЛЮЧЕВЫЕ НАХОДКИ\n"
            "• [Находка 1 — конкретная, с цифрами]\n"
            "• [Находка 2 — паттерн поведения]\n"
            "• [Находка 3 — связь питание/вес]\n\n"
            "⚠️ ЗОНЫ РОСТА\n"
            "(2-3 области где есть проблемы + почему это важно)\n\n"
            "✅ СИЛЬНЫЕ СТОРОНЫ\n"
            "(1-2 вещи которые уже работают отлично)\n\n"
            "🎯 ПЛАН ДЕЙСТВИЙ (ТОП-3)\n"
            "1. [Самое важное изменение — как сделать]\n"
            "2. [Второе по важности]\n"
            "3. [Закрепление результата]\n\n"
            "💬 СЛОВО ПОДДЕРЖКИ\n"
            "(1-2 предложения — честных, мотивирующих)\n\n"
            "ВАЖНО:\n"
            "- Будь КОНКРЕТНЫМ — используй цифры из данных\n"
            "- Не давай общих советов типа 'ешьте больше овощей'\n"
            "- Если данных мало — скажи честно, что нужно больше записей\n"
            "- Пиши как эксперт, а не как бот\n"
            "- Отвечай на РУССКОМ языке"
        )

        # === Вызов OpenRouter ===
        api_key = os.getenv("QWEN_API_KEY", "")
        if not api_key:
            return {
                "analysis": "⚠️ AI-анализ временно недоступен. Попробуйте позже.",
                "error": "API key not configured",
            }

        models = [
            "qwen/qwen3.6-plus:free",
            "nvidia/nemotron-3-super-120b-a12b:free",
            "minimax/minimax-m2.5:free",
        ]

        result_text = None
        for model in models:
            payload = {
                "model": model,
                "messages": [
                    {"role": "system", "content": "Ты — элитный нутрициолог и поведенческий психолог. Анализируй глубоко, думай пошагово, отвечай на русском."},
                    {"role": "user", "content": prompt}
                ],
                "max_tokens": 3000,
                "temperature": 0.8,
            }

            req = urllib.request.Request(
                "https://openrouter.ai/api/v1/chat/completions",
                data=json.dumps(payload).encode('utf-8'),
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                    "HTTP-Referer": "http://localhost:8000",
                    "X-Title": "EathWM"
                },
                method="POST"
            )

            try:
                with urllib.request.urlopen(req, timeout=120) as response:
                    result = json.loads(response.read().decode('utf-8'))
                result_text = result.get("choices", [{}])[0].get("message", {}).get("content", "")
                if result_text:
                    print(f"[deep_ai_analysis] Успех с моделью: {model}")
                    break
                print(f"[deep_ai_analysis] Пустой ответ от {model}")
            except urllib.error.HTTPError as e:
                error_body = e.read().decode('utf-8') if e.fp else ""
                print(f"[deep_ai_analysis] {model} ошибка {e.code}: {error_body[:200]}")
            except Exception as e:
                print(f"[deep_ai_analysis] {model} исключение: {e}")

        if not result_text:
            return {
                "analysis": "⚠️ AI-анализ временно недоступен. Все модели перегружены. Попробуйте позже — монеты будут возвращены.",
                "error": "all_models_failed",
                "refund": True,
            }

        # Очистка от markdown
        result_text = re.sub(r"```.*?```", "", result_text, flags=re.DOTALL)
        result_text = result_text.strip()

        return {
            "analysis": result_text,
            "period": "14 дней",
            "days_analyzed": days_count,
            "timestamp": self._now_iso(),
        }

    def debug_unlock_achievement(
        self, external_id: str, achievement_id: str
    ) -> dict[str, Any]:
        """Разблокировать достижение и начислить eat_coins по шаблону (как при обычном unlock). Повтор не дублирует монеты."""
        with self._connect() as connection:
            exists = connection.execute(
                "SELECT 1 FROM users WHERE external_id = ?", (external_id,)
            ).fetchone()
            if not exists:
                raise ValueError("User not found")
            row = connection.execute(
                "SELECT points FROM achievement_templates WHERE id = ?",
                (achievement_id,),
            ).fetchone()
            if not row:
                raise ValueError("Achievement not found")
            points = int(row["points"])
            now = self._now_iso()
            cur = connection.execute(
                """
                INSERT OR IGNORE INTO user_achievements (user_external_id, achievement_id, unlocked_at)
                VALUES (?, ?, ?)
                """,
                (external_id, achievement_id, now),
            )
            if cur.rowcount == 0:
                snap = self.get_user_snapshot(external_id)
                return {
                    "unlocked": False,
                    "already_had": True,
                    "achievement_id": achievement_id,
                    "coins_added": 0,
                    "user": snap,
                }
            connection.execute(
                "UPDATE users SET eat_coins = eat_coins + ?, updated_at = ? WHERE external_id = ?",
                (points, now, external_id),
            )
            self._check_and_unlock_achievements(connection, external_id)
        snap = self.get_user_snapshot(external_id)
        return {
            "unlocked": True,
            "already_had": False,
            "achievement_id": achievement_id,
            "coins_added": points,
            "user": snap,
        }

    def delete_user(self, external_id: str) -> None:
        """Удалить пользователя и все его данные."""
        with self._connect() as connection:
            # Удаляем все записи пользователя
            connection.execute(
                "DELETE FROM meal_entries WHERE user_external_id = ?", (external_id,)
            )
            connection.execute(
                "DELETE FROM water_entries WHERE user_external_id = ?", (external_id,)
            )
            connection.execute(
                "DELETE FROM weight_entries WHERE user_external_id = ?", (external_id,)
            )
            connection.execute(
                "DELETE FROM user_quests WHERE user_external_id = ?", (external_id,)
            )
            connection.execute(
                "DELETE FROM user_achievements WHERE user_external_id = ?",
                (external_id,),
            )
            connection.execute(
                "DELETE FROM favorite_recipes WHERE user_external_id = ?",
                (external_id,),
            )
            connection.execute(
                "DELETE FROM referrals WHERE referred_external_id = ? OR referrer_external_id = ?",
                (external_id, external_id),
            )
            connection.execute(
                "DELETE FROM spin_history WHERE user_external_id = ?", (external_id,)
            )
            connection.execute(
                "DELETE FROM friendships WHERE user_external_id = ? OR friend_external_id = ?",
                (external_id, external_id),
            )
            connection.execute(
                "DELETE FROM promo_activations WHERE user_external_id = ?",
                (external_id,),
            )

            # Последним удаляем пользователя
            connection.execute(
                "DELETE FROM users WHERE external_id = ?", (external_id,)
            )

    def get_streak_data(self, external_id: str) -> dict[str, Any] | None:
        """Получить данные о стрике пользователя."""
        with self._connect() as connection:
            user = connection.execute(
                "SELECT streak_days, best_streak, freeze_count, streak_history FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()
            if not user:
                return None

            import json

            streak_history = json.loads(user["streak_history"] or "[]")

            # Генерируем данные для последней недели
            today = datetime.now(tz=timezone.utc).date()
            week_days = []
            for i in range(6, -1, -1):  # 7 дней назад до сегодня
                day = today - timedelta(days=i)
                day_str = day.isoformat()
                is_completed = day_str in streak_history
                is_today = i == 0

                week_days.append(
                    {
                        "date": day_str,
                        "day_name": ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"][
                            day.weekday()
                        ],
                        "day_num": day.day,
                        "completed": is_completed,
                        "is_today": is_today,
                    }
                )

            return {
                "current_streak": user["streak_days"],
                "best_streak": user["best_streak"],
                "freeze_count": user["freeze_count"],
                "week_days": week_days,
            }

    def use_freeze(self, external_id: str) -> dict[str, Any] | None:
        """Использовать заморозку стрика."""
        import json
        today = self._today()
        
        with self._connect() as connection:
            user = connection.execute(
                "SELECT freeze_count, streak_history, streak_days, best_streak FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()
            if not user or user["freeze_count"] <= 0:
                return None

            # Уменьшаем счётчик заморозок
            connection.execute(
                "UPDATE users SET freeze_count = freeze_count - 1, updated_at = ? WHERE external_id = ?",
                (self._now_iso(), external_id),
            )
            
            # Добавляем сегодняшний день в streak_history если ещё не добавлен
            streak_history = json.loads(user["streak_history"] or "[]")
            if today not in streak_history:
                streak_history.append(today)
                streak_history = streak_history[-30:]  # Храним только последние 30 дней
                
                # Обновляем streak_history в базе
                connection.execute(
                    "UPDATE users SET streak_history = ? WHERE external_id = ?",
                    (json.dumps(streak_history), external_id),
                )
                
                # Обновляем best_streak если нужно
                if user["streak_days"] > user["best_streak"]:
                    connection.execute(
                        "UPDATE users SET best_streak = ? WHERE external_id = ?",
                        (user["streak_days"], external_id),
                    )

        return self.get_user_snapshot(external_id)

    def add_freeze(self, external_id: str, count: int = 1) -> dict[str, Any] | None:
        """Добавить заморозки пользователю."""
        with self._connect() as connection:
            connection.execute(
                "UPDATE users SET freeze_count = freeze_count + ?, updated_at = ? WHERE external_id = ?",
                (count, self._now_iso(), external_id),
            )

        return self.get_user_snapshot(external_id)

    def update_streak_history(
        self, external_id: str, completed: bool = True
    ) -> dict[str, Any] | None:
        """Обновить историю стрика (добавить сегодняшний день)."""
        today = self._today()
        with self._connect() as connection:
            user = connection.execute(
                "SELECT streak_history, streak_days, best_streak FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()
            if not user:
                return None

            import json

            streak_history = json.loads(user["streak_history"] or "[]")

            if completed and today not in streak_history:
                streak_history.append(today)
                # Храним только последние 30 дней
                streak_history = streak_history[-30:]

                # Обновляем best_streak если нужно
                if user["streak_days"] > user["best_streak"]:
                    connection.execute(
                        "UPDATE users SET best_streak = ? WHERE external_id = ?",
                        (user["streak_days"], external_id),
                    )

            connection.execute(
                "UPDATE users SET streak_history = ?, updated_at = ? WHERE external_id = ?",
                (json.dumps(streak_history), self._now_iso(), external_id),
            )
            achievements_unlocked = self._check_and_unlock_achievements(connection, external_id)
            connection.commit()

        result = self.get_user_snapshot(external_id)
        result["achievements_unlocked"] = achievements_unlocked
        auto_quest_result = self.check_auto_quests(external_id)
        if auto_quest_result:
            auto_quest_result["achievements_unlocked"] = achievements_unlocked
            return auto_quest_result
        return result

    def add_workout(
        self,
        external_id: str,
        exercise_name: str,
        sets: int = 0,
        reps: int = 0,
        weight: float = 0,
        duration_minutes: int = 0,
        notes: str = "",
        workout_date: str = None,
    ) -> dict[str, Any]:
        """Добавить тренировку."""
        import uuid
        from datetime import datetime, timezone

        workout_id = f"workout-{uuid.uuid4().hex[:12]}"
        created_at = self._now_iso()
        if not workout_date:
            workout_date = self._today()

        with self._connect() as connection:
            connection.execute(
                """
                INSERT INTO workout_entries (id, user_external_id, exercise_name, sets, reps, weight, duration_minutes, notes, workout_date, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    workout_id,
                    external_id,
                    exercise_name,
                    sets,
                    reps,
                    weight,
                    duration_minutes,
                    notes,
                    workout_date,
                    created_at,
                ),
            )

        return self.get_user_snapshot(external_id)

    def get_workouts(self, external_id: str, limit: int = 50) -> list[dict[str, Any]]:
        """Получить список тренировок пользователя."""
        with self._connect() as connection:
            rows = connection.execute(
                """
                SELECT * FROM workout_entries
                WHERE user_external_id = ?
                ORDER BY workout_date DESC, created_at DESC
                LIMIT ?
                """,
                (external_id, limit),
            ).fetchall()

        return [dict(row) for row in rows]

    def delete_workout(self, external_id: str, workout_id: str) -> dict[str, Any]:
        """Удалить тренировку."""
        with self._connect() as connection:
            workout = connection.execute(
                "SELECT id FROM workout_entries WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Workout not found")

            connection.execute(
                "DELETE FROM workout_entries WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            )

        return self.get_user_snapshot(external_id)

    def start_workout(self, external_id: str) -> dict[str, Any]:
        """Начать новую тренировку."""
        import uuid
        from datetime import datetime, timezone

        workout_id = f"workout-{uuid.uuid4().hex[:12]}"
        created_at = self._now_iso()

        with self._connect() as connection:
            connection.execute(
                """
                INSERT INTO workout_entries (id, user_external_id, exercise_name, sets, reps, weight, duration_minutes, notes, workout_date, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    workout_id,
                    external_id,
                    "Новая тренировка",
                    0,
                    0,
                    0,
                    0,
                    "",
                    self._today(),
                    created_at,
                ),
            )

        return self.get_user_snapshot(external_id)

    def add_exercise_to_workout(
        self, external_id: str, workout_id: str, exercise_name: str
    ) -> dict[str, Any]:
        """Добавить упражнение к тренировке."""
        with self._connect() as connection:
            # Проверяем что тренировка принадлежит пользователю
            workout = connection.execute(
                "SELECT id FROM workout_entries WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Тренировка не найдена")

            # Получаем текущие данные
            current = connection.execute(
                "SELECT * FROM workout_entries WHERE id = ?",
                (workout_id,),
            ).fetchone()

            # Добавляем упражнение к названию
            current_name = current["exercise_name"] or ""
            if current_name and current_name != "Новая тренировка":
                new_name = current_name + ", " + exercise_name
            else:
                new_name = exercise_name

            connection.execute(
                "UPDATE workout_entries SET exercise_name = ? WHERE id = ?",
                (new_name, workout_id),
            )

        return self.get_user_snapshot(external_id)

    def add_set_to_workout(
        self, external_id: str, workout_id: str, weight: float, reps: int
    ) -> dict[str, Any]:
        """Добавить подход к тренировке (увеличивает total_weight)."""
        with self._connect() as connection:
            # Проверяем что тренировка принадлежит пользователю
            workout = connection.execute(
                "SELECT id, weight, sets FROM workout_entries WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Тренировка не найдена")

            # Обновляем вес и подходы
            new_total_weight = (workout["weight"] or 0) + (weight * reps)
            new_sets = (workout["sets"] or 0) + 1

            connection.execute(
                "UPDATE workout_entries SET weight = ?, sets = ? WHERE id = ?",
                (new_total_weight, new_sets, workout_id),
            )

        return self.get_user_snapshot(external_id)

    def finish_workout(self, external_id: str, workout_id: str) -> dict[str, Any]:
        """Завершить тренировку."""
        with self._connect() as connection:
            workout = connection.execute(
                "SELECT id FROM workout_entries WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Тренировка не найдена")

            # Считаем total_weight как сумму weight * reps
            total = connection.execute(
                "SELECT COALESCE(SUM(weight * reps), 0) FROM workout_entries WHERE id = ?",
                (workout_id,),
            ).fetchone()

            total_weight = total[0] if total else 0

            connection.execute(
                "UPDATE workout_entries SET weight = ? WHERE id = ?",
                (total_weight, workout_id),
            )

        return self.get_user_snapshot(external_id)

    def cancel_workout(self, external_id: str, workout_id: str) -> dict[str, Any]:
        """Отменить тренировку (удалить)."""
        return self.delete_workout(external_id, workout_id)

    # ===== НОВЫЕ МЕТОДЫ ДЛЯ ДНЕВНИКА ТРЕНИРОВОК =====

    def get_workout_history(
        self, external_id: str, limit: int = 50
    ) -> list[dict[str, Any]]:
        """Получить историю тренировок с датами и объёмами."""
        with self._connect() as connection:
            rows = connection.execute(
                """
                SELECT w.id, w.name, w.created_at, w.finished_at, w.total_weight, w.is_finished,
                       (SELECT COUNT(*) FROM exercises e WHERE e.workout_id = w.id) as exercise_count
                FROM workouts w
                WHERE w.user_external_id = ?
                ORDER BY w.created_at DESC
                LIMIT ?
                """,
                (external_id, limit),
            ).fetchall()

        result = []
        for row in rows:
            d = dict(row)
            # Форматируем дату
            created = d.get("created_at", "")
            if created:
                try:
                    dt = datetime.fromisoformat(created.replace("Z", "+00:00"))
                    d["workout_date"] = dt.strftime("%d.%m.%Y")
                except Exception:
                    d["workout_date"] = created[:10]
            result.append(d)
        return result

    def get_workout_detail(
        self, external_id: str, workout_id: str
    ) -> dict[str, Any] | None:
        """Получить детали тренировки со всеми упражнениями и подходами."""
        with self._connect() as connection:
            workout = connection.execute(
                """
                SELECT w.id, w.name, w.created_at, w.finished_at, w.total_weight, w.is_finished
                FROM workouts w
                WHERE w.id = ? AND w.user_external_id = ?
                """,
                (workout_id, external_id),
            ).fetchone()

            if not workout:
                return None

            detail = dict(workout)

            # Получаем упражнения
            exercises = connection.execute(
                """
                SELECT e.id, e.name, e.order_index
                FROM exercises e
                WHERE e.workout_id = ?
                ORDER BY e.order_index
                """,
                (workout_id,),
            ).fetchall()

            detail["exercises"] = []
            for ex in exercises:
                ex_dict = dict(ex)
                # Получаем подходы для упражнения
                sets = connection.execute(
                    """
                    SELECT s.id, s.weight, s.reps, s.is_done, s.order_index
                    FROM sets s
                    WHERE s.exercise_id = ?
                    ORDER BY s.order_index
                    """,
                    (ex_dict["id"],),
                ).fetchall()
                ex_dict["sets"] = [dict(s) for s in sets]
                detail["exercises"].append(ex_dict)

            return detail

    def update_workout_name(
        self, external_id: str, workout_id: str, new_name: str
    ) -> dict[str, Any] | None:
        """Обновить название тренировки."""
        with self._connect() as connection:
            workout = connection.execute(
                "SELECT id FROM workouts WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Тренировка не найдена")

            connection.execute(
                "UPDATE workouts SET name = ? WHERE id = ?",
                (new_name, workout_id),
            )

        return self.get_user_snapshot(external_id)

    def repeat_workout(
        self, external_id: str, workout_id: str
    ) -> dict[str, Any] | None:
        """Создать копию тренировки с теми же упражнениями (без подходов)."""
        import uuid

        # Получаем оригинал
        detail = self.get_workout_detail(external_id, workout_id)
        if not detail:
            raise ValueError("Тренировка не найдена")

        new_workout_id = f"workout-{uuid.uuid4().hex[:12]}"
        created_at = self._now_iso()

        with self._connect() as connection:
            # Создаем новую тренировку
            connection.execute(
                """
                INSERT INTO workouts (id, user_external_id, name, is_finished, total_weight, created_at)
                VALUES (?, ?, ?, 0, 0, ?)
                """,
                (new_workout_id, external_id, detail["name"] + " (копия)", created_at),
            )

            # Копируем упражнения (без подходов)
            for i, ex in enumerate(detail.get("exercises", [])):
                connection.execute(
                    """
                    INSERT INTO exercises (workout_id, name, order_index)
                    VALUES (?, ?, ?)
                    """,
                    (new_workout_id, ex["name"], i),
                )

        return self.get_user_snapshot(external_id)

    def delete_exercise(
        self, external_id: str, exercise_id: str
    ) -> dict[str, Any] | None:
        """Удалить упражнение (и все его подходы)."""
        with self._connect() as connection:
            # Проверяем что упражнение принадлежит тренировке пользователя
            ex = connection.execute(
                """
                SELECT e.id FROM exercises e
                JOIN workouts w ON w.id = e.workout_id
                WHERE e.id = ? AND w.user_external_id = ?
                """,
                (exercise_id, external_id),
            ).fetchone()
            if not ex:
                raise ValueError("Упражнение не найдено")

            connection.execute("DELETE FROM exercises WHERE id = ?", (exercise_id,))

        return self.get_user_snapshot(external_id)

    def update_set(
        self, external_id: str, set_id: str, weight: float, reps: int, is_done: bool
    ) -> dict[str, Any] | None:
        """Обновить подход."""
        with self._connect() as connection:
            # Проверяем что подход принадлежит упражнению пользователя
            s = connection.execute(
                """
                SELECT s.id, s.exercise_id FROM sets s
                JOIN exercises e ON e.id = s.exercise_id
                JOIN workouts w ON w.id = e.workout_id
                WHERE s.id = ? AND w.user_external_id = ?
                """,
                (set_id, external_id),
            ).fetchone()
            if not s:
                raise ValueError("Подход не найден")

            connection.execute(
                "UPDATE sets SET weight = ?, reps = ?, is_done = ? WHERE id = ?",
                (weight, reps, 1 if is_done else 0, set_id),
            )

            # Пересчитываем total_weight
            self._recalculate_workout_weight(connection, s)

        return self.get_user_snapshot(external_id)

    def delete_set(self, external_id: str, set_id: str) -> dict[str, Any] | None:
        """Удалить подход."""
        with self._connect() as connection:
            s = connection.execute(
                """
                SELECT s.id, s.exercise_id FROM sets s
                JOIN exercises e ON e.id = s.exercise_id
                JOIN workouts w ON w.id = e.workout_id
                WHERE s.id = ? AND w.user_external_id = ?
                """,
                (set_id, external_id),
            ).fetchone()
            if not s:
                raise ValueError("Подход не найден")

            connection.execute("DELETE FROM sets WHERE id = ?", (set_id,))

            # Пересчитываем total_weight после удаления
            self._recalculate_workout_weight(connection, s)

        return self.get_user_snapshot(external_id)

    def add_exercise_to_workout_v2(
        self, external_id: str, workout_id: str, exercise_name: str
    ) -> dict[str, Any] | None:
        """Добавить упражнение к тренировке (новая версия)."""
        with self._connect() as connection:
            workout = connection.execute(
                "SELECT id FROM workouts WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Тренировка не найдена")

            # Получаем максимальный order_index
            max_order = connection.execute(
                "SELECT COALESCE(MAX(order_index), -1) FROM exercises WHERE workout_id = ?",
                (workout_id,),
            ).fetchone()
            new_order = (max_order[0] or -1) + 1

            connection.execute(
                """
                INSERT INTO exercises (workout_id, name, order_index)
                VALUES (?, ?, ?)
                """,
                (workout_id, exercise_name, new_order),
            )

        return self.get_user_snapshot(external_id)

    def add_set_to_exercise(
        self, external_id: str, exercise_id: str, weight: float, reps: int
    ) -> dict[str, Any] | None:
        """Добавить подход к упражнению."""
        with self._connect() as connection:
            # Проверяем что упражнение принадлежит тренировке пользователя
            ex = connection.execute(
                """
                SELECT e.id, e.workout_id FROM exercises e
                JOIN workouts w ON w.id = e.workout_id
                WHERE e.id = ? AND w.user_external_id = ?
                """,
                (exercise_id, external_id),
            ).fetchone()
            if not ex:
                raise ValueError("Упражнение не найдено")

            # Получаем максимальный order_index
            max_order = connection.execute(
                "SELECT COALESCE(MAX(order_index), -1) FROM sets WHERE exercise_id = ?",
                (exercise_id,),
            ).fetchone()
            new_order = (max_order[0] or -1) + 1

            connection.execute(
                """
                INSERT INTO sets (exercise_id, weight, reps, is_done, order_index)
                VALUES (?, ?, ?, 0, ?)
                """,
                (exercise_id, weight, reps, new_order),
            )

            # Пересчитываем total_weight
            self._recalculate_workout_weight(connection, ex)

        return self.get_user_snapshot(external_id)

    def _recalculate_workout_weight(self, connection, ex_or_set) -> None:
        """Пересчитать total_weight тренировки."""
        workout_id = None

        if hasattr(ex_or_set, "keys"):
            d = dict(ex_or_set)
            if "workout_id" in d:
                workout_id = d["workout_id"]
            elif "exercise_id" in d:
                # Нужно найти workout_id через exercise
                ex = connection.execute(
                    "SELECT workout_id FROM exercises WHERE id = ?",
                    (d.get("exercise_id") or d.get("id"),),
                ).fetchone()
                if ex:
                    workout_id = ex[0]

        if not workout_id:
            return

        # Считаем сумму weight * reps по всем подходам
        total = connection.execute(
            """
            SELECT COALESCE(SUM(s.weight * s.reps), 0)
            FROM sets s
            JOIN exercises e ON e.id = s.exercise_id
            WHERE e.workout_id = ?
            """,
            (workout_id,),
        ).fetchone()

        if total:
            connection.execute(
                "UPDATE workouts SET total_weight = ? WHERE id = ?",
                (total[0], workout_id),
            )

    def finish_workout_v2(
        self, external_id: str, workout_id: str
    ) -> dict[str, Any] | None:
        """Завершить тренировку (пометить как finished и посчитать total_weight)."""
        from datetime import datetime, timezone

        with self._connect() as connection:
            workout = connection.execute(
                "SELECT id FROM workouts WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Тренировка не найдена")

            # Пересчитываем total_weight
            total = connection.execute(
                """
                SELECT COALESCE(SUM(s.weight * s.reps), 0)
                FROM sets s
                JOIN exercises e ON e.id = s.exercise_id
                WHERE e.workout_id = ?
                """,
                (workout_id,),
            ).fetchone()

            total_weight = total[0] if total else 0

            connection.execute(
                """
                UPDATE workouts
                SET is_finished = 1, finished_at = ?, total_weight = ?
                WHERE id = ?
                """,
                (self._now_iso(), total_weight, workout_id),
            )

        return self.get_user_snapshot(external_id)

    # === Методы для раздела "Тренировки" (новая структура) ===

    def create_workout(
        self, external_id: str, name: str = "Новая тренировка"
    ) -> dict[str, Any]:
        """Создать новую тренировку."""
        import uuid

        workout_id = str(uuid.uuid4())
        created_at = self._now_iso()

        with self._connect() as connection:
            connection.execute(
                """
                INSERT INTO workouts (id, user_external_id, name, is_finished, total_weight, created_at)
                VALUES (?, ?, ?, 0, 0, ?)
                """,
                (workout_id, external_id, name, created_at),
            )

        return self.get_user_snapshot(external_id)

    def get_workout_history(
        self, external_id: str, limit: int = 50
    ) -> list[dict[str, Any]]:
        """Получить список тренировок пользователя, отсортированных по дате убыванию."""
        with self._connect() as connection:
            rows = connection.execute(
                """
                SELECT w.id, w.name, w.created_at, w.finished_at, w.is_finished, w.total_weight,
                       COUNT(DISTINCT e.id) as exercises_count,
                       COUNT(DISTINCT s.id) as sets_count
                FROM workouts w
                LEFT JOIN exercises e ON e.workout_id = w.id
                LEFT JOIN sets s ON s.exercise_id = e.id
                WHERE w.user_external_id = ?
                GROUP BY w.id
                ORDER BY w.created_at DESC
                LIMIT ?
                """,
                (external_id, limit),
            ).fetchall()

        return [dict(row) for row in rows]

    def get_workout_details(
        self, external_id: str, workout_id: str
    ) -> dict[str, Any] | None:
        """Получить детали тренировки со всеми упражнениями и подходами."""
        with self._connect() as connection:
            workout = connection.execute(
                """
                SELECT id, name, created_at, finished_at, is_finished, total_weight
                FROM workouts
                WHERE id = ? AND user_external_id = ?
                """,
                (workout_id, external_id),
            ).fetchone()

            if not workout:
                return None

            workout_dict = dict(workout)

            # Получаем упражнения
            exercises = connection.execute(
                """
                SELECT id, name, order_index
                FROM exercises
                WHERE workout_id = ?
                ORDER BY order_index
                """,
                (workout_id,),
            ).fetchall()

            workout_dict["exercises"] = []
            for ex in exercises:
                ex_dict = dict(ex)
                # Получаем подходы для каждого упражнения
                sets = connection.execute(
                    """
                    SELECT id, weight, reps, is_done, order_index
                    FROM sets
                    WHERE exercise_id = ?
                    ORDER BY order_index
                    """,
                    (ex_dict["id"],),
                ).fetchall()
                ex_dict["sets"] = [dict(s) for s in sets]
                workout_dict["exercises"].append(ex_dict)

            return workout_dict

    def update_workout_name(
        self, external_id: str, workout_id: str, name: str
    ) -> dict[str, Any]:
        """Обновить название тренировки."""
        with self._connect() as connection:
            workout = connection.execute(
                "SELECT id FROM workouts WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Тренировка не найдена")

            connection.execute(
                "UPDATE workouts SET name = ? WHERE id = ?",
                (name, workout_id),
            )

        return self.get_user_snapshot(external_id)

    def finish_workout_new(self, external_id: str, workout_id: str) -> dict[str, Any]:
        """Завершить тренировку и посчитать total_weight."""
        with self._connect() as connection:
            workout = connection.execute(
                "SELECT id FROM workouts WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Тренировка не найдена")

            # Считаем total_weight как сумму weight * reps по всем подходам
            total = connection.execute(
                """
                SELECT COALESCE(SUM(s.weight * s.reps), 0)
                FROM sets s
                JOIN exercises e ON e.id = s.exercise_id
                WHERE e.workout_id = ?
                """,
                (workout_id,),
            ).fetchone()

            total_weight = total[0] if total else 0

            connection.execute(
                """
                UPDATE workouts
                SET is_finished = 1, finished_at = ?, total_weight = ?
                WHERE id = ?
                """,
                (self._now_iso(), total_weight, workout_id),
            )

        return self.get_user_snapshot(external_id)

    def delete_workout_new(self, external_id: str, workout_id: str) -> dict[str, Any]:
        """Удалить тренировку со всеми упражнениями и подходами."""
        with self._connect() as connection:
            workout = connection.execute(
                "SELECT id FROM workouts WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Тренировка не найдена")

            # Каскадное удаление удалит exercises и sets автоматически
            connection.execute(
                "DELETE FROM workouts WHERE id = ?",
                (workout_id,),
            )

        return self.get_user_snapshot(external_id)

    def add_exercise_to_workout_new(
        self, external_id: str, workout_id: str, exercise_name: str
    ) -> dict[str, Any]:
        """Добавить упражнение к тренировке."""
        with self._connect() as connection:
            workout = connection.execute(
                "SELECT id FROM workouts WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Тренировка не найдена")

            # Получаем максимальный order_index
            max_order = connection.execute(
                "SELECT COALESCE(MAX(order_index), -1) FROM exercises WHERE workout_id = ?",
                (workout_id,),
            ).fetchone()[0]

            import uuid

            exercise_id = str(uuid.uuid4())

            connection.execute(
                """
                INSERT INTO exercises (id, workout_id, name, order_index)
                VALUES (?, ?, ?, ?)
                """,
                (exercise_id, workout_id, exercise_name, max_order + 1),
            )

            # Добавляем первый подход автоматически
            set_id = str(uuid.uuid4())
            connection.execute(
                """
                INSERT INTO sets (id, exercise_id, weight, reps, is_done, order_index)
                VALUES (?, ?, 0, 0, 0, 0)
                """,
                (set_id, exercise_id),
            )

            connection.commit()

        return self.get_user_snapshot(external_id)

    def delete_exercise(self, external_id: str, exercise_id: str) -> dict[str, Any]:
        """Удалить упражнение (подходы удалятся каскадом)."""
        with self._connect() as connection:
            exercise = connection.execute(
                """
                SELECT e.id FROM exercises e
                JOIN workouts w ON w.id = e.workout_id
                WHERE e.id = ? AND w.user_external_id = ?
                """,
                (exercise_id, external_id),
            ).fetchone()
            if not exercise:
                raise ValueError("Упражнение не найдено")

            connection.execute("DELETE FROM exercises WHERE id = ?", (exercise_id,))

        return self.get_user_snapshot(external_id)

    def add_set_to_exercise(
        self, external_id: str, exercise_id: str, weight: float, reps: int
    ) -> dict[str, Any]:
        """Добавить подход к упражнению."""
        with self._connect() as connection:
            exercise = connection.execute(
                """
                SELECT e.id FROM exercises e
                JOIN workouts w ON w.id = e.workout_id
                WHERE e.id = ? AND w.user_external_id = ?
                """,
                (exercise_id, external_id),
            ).fetchone()
            if not exercise:
                raise ValueError("Упражнение не найдено")

            # Получаем максимальный order_index
            max_order = connection.execute(
                "SELECT COALESCE(MAX(order_index), -1) FROM sets WHERE exercise_id = ?",
                (exercise_id,),
            ).fetchone()[0]

            import uuid

            set_id = str(uuid.uuid4())

            connection.execute(
                """
                INSERT INTO sets (id, exercise_id, weight, reps, is_done, order_index)
                VALUES (?, ?, ?, ?, 0, ?)
                """,
                (set_id, exercise_id, weight, reps, max_order + 1),
            )

        return self.get_user_snapshot(external_id)

    def update_set(
        self,
        external_id: str,
        set_id: str,
        weight: float = None,
        reps: int = None,
        is_done: bool = None,
    ) -> dict[str, Any]:
        """Обновить подход."""
        with self._connect() as connection:
            set_row = connection.execute(
                """
                SELECT s.id FROM sets s
                JOIN exercises e ON e.id = s.exercise_id
                JOIN workouts w ON w.id = e.workout_id
                WHERE s.id = ? AND w.user_external_id = ?
                """,
                (set_id, external_id),
            ).fetchone()
            if not set_row:
                raise ValueError("Подход не найден")

            updates = []
            values = []
            if weight is not None:
                updates.append("weight = ?")
                values.append(weight)
            if reps is not None:
                updates.append("reps = ?")
                values.append(reps)
            if is_done is not None:
                updates.append("is_done = ?")
                values.append(1 if is_done else 0)

            if updates:
                values.append(set_id)
                connection.execute(
                    f"UPDATE sets SET {', '.join(updates)} WHERE id = ?",
                    values,
                )

            # Пересчитываем total_weight тренировки
            workout_id = connection.execute(
                """
                SELECT w.id FROM workouts w
                JOIN exercises e ON e.id = (SELECT exercise_id FROM sets WHERE id = ?)
                WHERE w.user_external_id = ?
                """,
                (set_id, external_id),
            ).fetchone()[0]

            total = connection.execute(
                """
                SELECT COALESCE(SUM(s.weight * s.reps), 0)
                FROM sets s
                JOIN exercises e ON e.id = s.exercise_id
                WHERE e.workout_id = ?
                """,
                (workout_id,),
            ).fetchone()[0]

            connection.execute(
                "UPDATE workouts SET total_weight = ? WHERE id = ?",
                (total, workout_id),
            )

        return self.get_user_snapshot(external_id)

    def delete_set(self, external_id: str, set_id: str) -> dict[str, Any]:
        """Удалить подход."""
        with self._connect() as connection:
            set_row = connection.execute(
                """
                SELECT s.id FROM sets s
                JOIN exercises e ON e.id = s.exercise_id
                JOIN workouts w ON w.id = e.workout_id
                WHERE s.id = ? AND w.user_external_id = ?
                """,
                (set_id, external_id),
            ).fetchone()
            if not set_row:
                raise ValueError("Подход не найден")

            # Получаем workout_id перед удалением
            workout_id = connection.execute(
                """
                SELECT w.id FROM workouts w
                JOIN exercises e ON e.id = (SELECT exercise_id FROM sets WHERE id = ?)
                WHERE w.user_external_id = ?
                """,
                (set_id, external_id),
            ).fetchone()[0]

            connection.execute("DELETE FROM sets WHERE id = ?", (set_id,))

            # Пересчитываем total_weight
            total = connection.execute(
                """
                SELECT COALESCE(SUM(s.weight * s.reps), 0)
                FROM sets s
                JOIN exercises e ON e.id = s.exercise_id
                WHERE e.workout_id = ?
                """,
                (workout_id,),
            ).fetchone()[0]

            connection.execute(
                "UPDATE workouts SET total_weight = ? WHERE id = ?",
                (total, workout_id),
            )

        return self.get_user_snapshot(external_id)

    def repeat_workout(self, external_id: str, workout_id: str) -> dict[str, Any]:
        """Создать копию тренировки с теми же упражнениями (без подходов)."""
        import uuid

        with self._connect() as connection:
            # Получаем исходную тренировку
            workout = connection.execute(
                "SELECT name FROM workouts WHERE id = ? AND user_external_id = ?",
                (workout_id, external_id),
            ).fetchone()
            if not workout:
                raise ValueError("Тренировка не найдена")

            new_workout_id = str(uuid.uuid4())
            created_at = self._now_iso()

            # Создаём новую тренировку
            connection.execute(
                """
                INSERT INTO workouts (id, user_external_id, name, is_finished, total_weight, created_at)
                VALUES (?, ?, ?, 0, 0, ?)
                """,
                (new_workout_id, external_id, workout["name"] + " (копия)", created_at),
            )

            # Копируем упражнения
            exercises = connection.execute(
                "SELECT id, name, order_index FROM exercises WHERE workout_id = ? ORDER BY order_index",
                (workout_id,),
            ).fetchall()

            for ex in exercises:
                new_exercise_id = str(uuid.uuid4())
                connection.execute(
                    """
                    INSERT INTO exercises (id, workout_id, name, order_index)
                    VALUES (?, ?, ?, ?)
                    """,
                    (new_exercise_id, new_workout_id, ex["name"], ex["order_index"]),
                )

        return self.get_user_snapshot(external_id)

    # ===== МЕТОДЫ ДЛЯ ИСТОРИИ ВЕСА (ДИНАМИКА) =====
    
    def get_weight_history(self, external_id: str, period: str = "1m") -> list[dict[str, Any]]:
        """Получить историю веса за период. period: "1m", "3m", "max"."""
        from datetime import datetime, timedelta
        
        with self._connect() as connection:
            # Определяем дату начала периода
            if period == "1m":
                start_date = (datetime.now() - timedelta(days=30)).isoformat()
            elif period == "3m":
                start_date = (datetime.now() - timedelta(days=90)).isoformat()
            else:  # "max"
                start_date = "2000-01-01"
            
            # Получаем записи из weight_history
            rows = connection.execute(
                """
                SELECT weight, recorded_at
                FROM weight_history
                WHERE user_external_id = ? AND recorded_at >= ?
                ORDER BY recorded_at ASC
                """,
                (external_id, start_date),
            ).fetchall()
            
            history = [{"weight": row["weight"], "date": row["recorded_at"]} for row in rows]
            
            # Если записей нет, пробуем получить из users.updated_at
            if not history:
                user = connection.execute(
                    "SELECT weight, updated_at FROM users WHERE external_id = ?",
                    (external_id,),
                ).fetchone()
                if user and user["weight"]:
                    history = [{"weight": user["weight"], "date": user["updated_at"]}]
            
            return history
    
    def add_weight_history_entry(self, external_id: str, weight: float) -> None:
        """Добавить запись в историю веса."""
        with self._connect() as connection:
            connection.execute(
                """
                INSERT INTO weight_history (user_external_id, weight, recorded_at)
                VALUES (?, ?, ?)
                """,
                (external_id, weight, self._now_iso()),
            )
    
    def update_weight_with_history(self, external_id: str, weight: float) -> dict[str, Any]:
        """Обновить вес пользователя и добавить запись в историю."""
        # Сначала обновляем вес в users
        self.update_user_field(external_id, "weight", weight)
        
        # Добавляем запись в историю
        self.add_weight_history_entry(external_id, weight)
        
        return self.get_user_snapshot(external_id)

    # ===== МЕТОДЫ ДЛЯ СТАТИСТИКИ ВЕСА (ИМТ И ПРОГРЕСС) =====
    
    def get_weight_stats(self, external_id: str) -> dict[str, Any]:
        """Получить статистику веса: ИМТ, прогресс, сброшено, осталось."""
        with self._connect() as connection:
            user = connection.execute(
                "SELECT weight, target_weight, start_weight, height FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()
            
            if not user:
                return {"error": "Пользователь не найден"}
            
            current_weight = user["weight"] or 0
            target_weight = user["target_weight"] or 0
            start_weight = user["start_weight"] or 0
            height = user["height"] or 170  # см
            
            # Расчёт ИМТ
            height_m = height / 100
            bmi = current_weight / (height_m ** 2) if height_m > 0 else 0
            
            # Определение категории ИМТ
            if bmi < 18.5:
                bmi_label = "Дефицит"
                bmi_color = "#3b82f6"  # синий
            elif bmi < 25:
                bmi_label = "Норма"
                bmi_color = "#4ade80"  # зелёный
            elif bmi < 30:
                bmi_label = "Избыток"
                bmi_color = "#f59e0b"  # оранжевый
            else:
                bmi_label = "Ожирение"
                bmi_color = "#ef4444"  # красный
            
            # Расчёт прогресса
            lost = start_weight - current_weight  # положительно если похудел
            remaining = current_weight - target_weight  # сколько ещё сбросить
            total_to_lose = start_weight - target_weight
            progress_percent = round((lost / total_to_lose * 100)) if total_to_lose != 0 else 0
            
            return {
                "bmi": round(bmi, 1),
                "bmi_label": bmi_label,
                "bmi_color": bmi_color,
                "lost": round(lost, 1),
                "remaining": round(max(0, remaining), 1),
                "progress_percent": max(0, min(100, progress_percent)),
                "start_weight": round(start_weight, 1),
                "current_weight": round(current_weight, 1),
                "target_weight": round(target_weight, 1),
            }

    # ==================== TON WALLET METHODS ====================

    def save_wallet_address(self, external_id: str, address: str) -> dict:
        """Сохранить адрес TON кошелька пользователя."""
        with self._connect() as connection:
            connection.execute(
                "UPDATE users SET wallet_address = ?, updated_at = ? WHERE external_id = ?",
                (address, self._now(), external_id),
            )
        return {"success": True, "address": address}

    def get_wallet_address(self, external_id: str) -> str | None:
        """Получить адрес TON кошелька пользователя."""
        with self._connect() as connection:
            row = connection.execute(
                "SELECT wallet_address FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()
            return row["wallet_address"] if row else None

    # ==================== AUTOMATED STREAK & REWARDS ====================

    def check_and_reset_streaks(self) -> dict[str, int]:
        """Проверить и сбросить стрики пользователей которые пропустили день.
        Если есть заморозка — использовать её вместо сброса."""
        from datetime import datetime, timedelta
        import json

        today = datetime.now(tz=timezone.utc).date()
        yesterday = today - timedelta(days=1)
        today_str = today.isoformat()
        yesterday_str = yesterday.isoformat()

        with self._connect() as connection:
            users = connection.execute(
                "SELECT external_id, streak_days, freeze_count, streak_history FROM users WHERE streak_days > 0"
            ).fetchall()

            reset_count = 0
            freeze_used = 0

            for user in users:
                streak_history = json.loads(user["streak_history"] or "[]")

                if not streak_history:
                    # Нет истории — сбрасываем
                    connection.execute(
                        "UPDATE users SET streak_days = 0, updated_at = ? WHERE external_id = ?",
                        (self._now_iso(), user["external_id"]),
                    )
                    reset_count += 1
                    continue

                last_date = streak_history[-1]

                if last_date != today_str and last_date != yesterday_str:
                    # Пропустил больше одного дня
                    if user["freeze_count"] > 0:
                        # Используем заморозку
                        connection.execute(
                            "UPDATE users SET freeze_count = freeze_count - 1, updated_at = ? WHERE external_id = ?",
                            (self._now_iso(), user["external_id"]),
                        )
                        freeze_used += 1
                    else:
                        # Сбрасываем стрик
                        connection.execute(
                            "UPDATE users SET streak_days = 0, updated_at = ? WHERE external_id = ?",
                            (self._now_iso(), user["external_id"]),
                        )
                        reset_count += 1

            connection.commit()

        print(f"[STREAK CHECK] Reset: {reset_count}, Freeze used: {freeze_used}")
        return {"reset": reset_count, "freeze_used": freeze_used}

    def distribute_weekly_rewards(self) -> dict[str, int]:
        """Начислить награды за неделю победителям в каждой лиге."""
        ranges = {
            "bronze": (0, 999),
            "silver": (1000, 2999),
            "gold": (3000, 5999),
            "platinum": (6000, 9999),
            "diamond": (10000, 999999),
        }

        multipliers = {
            "bronze": 1,
            "silver": 2,
            "gold": 5,
            "platinum": 10,
            "diamond": 20,
        }

        total_rewarded = 0
        total_coins_distributed = 0

        with self._connect() as connection:
            for league_name, (min_exp, max_exp) in ranges.items():
                multiplier = multipliers[league_name]

                # Получаем пользователей в этой лиге
                users = connection.execute(
                    """SELECT external_id, nickname, eat_coins
                       FROM users
                       WHERE in_rating = 1 OR in_rating IS NULL
                       AND eat_coins >= ? AND eat_coins <= ?
                       ORDER BY eat_coins DESC""",
                    (min_exp, max_exp),
                ).fetchall()

                if not users:
                    continue

                for i, user in enumerate(users):
                    coins = 0
                    if i == 0:  # 1 место
                        coins = 1000 * multiplier
                    elif i in (1, 2):  # 2-3 место
                        coins = 500 * multiplier
                    elif i <= 9:  # 4-10 место
                        coins = 100 * multiplier

                    if coins > 0:
                        connection.execute(
                            "UPDATE users SET eat_coins = eat_coins + ?, updated_at = ? WHERE external_id = ?",
                            (coins, self._now_iso(), user["external_id"]),
                        )
                        total_rewarded += 1
                        total_coins_distributed += coins
                        print(f"  [{league_name.upper()}] #{i+1} {user['nickname']} +{coins} coins")

                print(f"[{league_name.upper()}] Total rewarded: {sum(1 for u in users[:10] if True)}")

            connection.commit()

        print(f"[WEEKLY REWARDS] Total rewarded: {total_rewarded}, Total coins: {total_coins_distributed}")
        return {"rewarded_users": total_rewarded, "coins_distributed": total_coins_distributed}

    def promote_top_users(self) -> dict[str, int]:
        """Начислить бонус топ-20% пользователей в каждой лиге."""
        ranges = {
            "bronze": (0, 999),
            "silver": (1000, 2999),
            "gold": (3000, 5999),
            "platinum": (6000, 9999),
            "diamond": (10000, 999999),
        }

        bonus = 500
        total_promoted = 0

        with self._connect() as connection:
            for league_name, (min_exp, max_exp) in ranges.items():
                users = connection.execute(
                    """SELECT external_id, nickname, eat_coins
                       FROM users
                       WHERE in_rating = 1 OR in_rating IS NULL
                       AND eat_coins >= ? AND eat_coins <= ?
                       ORDER BY eat_coins DESC""",
                    (min_exp, max_exp),
                ).fetchall()

                if not users:
                    continue

                top_count = max(1, len(users) * 20 // 100)
                top_users = users[:top_count]

                for user in top_users:
                    connection.execute(
                        "UPDATE users SET eat_coins = eat_coins + ?, updated_at = ? WHERE external_id = ?",
                        (bonus, self._now_iso(), user["external_id"]),
                    )
                    total_promoted += 1
                    print(f"  [PROMOTE {league_name.upper()}] {user['nickname']} +{bonus} bonus")

            connection.commit()

        print(f"[LEAGUE PROMOTE] Total promoted: {total_promoted}")
        return {"promoted_users": total_promoted}

    # ==================== REFERRAL BONUS METHODS ====================

    def _get_booster_multiplier(self, connection, external_id: str) -> float:
        """Получить текущий множитель бустера для пользователя."""
        from datetime import datetime, timezone

        user = connection.execute(
            "SELECT booster_expires_at, booster_multiplier FROM users WHERE external_id = ?",
            (external_id,),
        ).fetchone()

        if not user or not user["booster_expires_at"]:
            return 1.0

        try:
            expires = datetime.fromisoformat(user["booster_expires_at"].replace("Z", "+00:00"))
            if expires > datetime.now(timezone.utc):
                return float(user["booster_multiplier"] or 1.0)
        except Exception:
            pass

        return 1.0

    def _add_coins_with_booster(self, connection, external_id: str, base_coins: int) -> int:
        """Начислить монеты с учётом бустера. Возвращает фактическое количество начисленных монет."""
        multiplier = self._get_booster_multiplier(connection, external_id)
        actual_coins = int(base_coins * multiplier)

        connection.execute(
            "UPDATE users SET eat_coins = eat_coins + ?, updated_at = ? WHERE external_id = ?",
            (actual_coins, self._now_iso(), external_id),
        )

        return actual_coins

    def check_referral_bonus(self, external_id: str) -> bool:
        """Проверить и начислить бонус за рефералов.
        Если количество рефералов кратно 3 — начислить +150 coins и +3 дня премиума."""
        from datetime import datetime, timedelta

        with self._connect() as connection:
            # Считаем количество рефералов
            count = connection.execute(
                "SELECT COUNT(*) as cnt FROM users WHERE referred_by = ?",
                (external_id,),
            ).fetchone()["cnt"]

            # Проверяем кратность 3
            if count == 0 or count % 3 != 0:
                return False

            user = connection.execute(
                "SELECT premium, premium_days_left, premium_expires_at FROM users WHERE external_id = ?",
                (external_id,),
            ).fetchone()

            if not user:
                return False

            now = self._now_iso()

            # Рассчитываем новую дату окончания премиума
            if user["premium_expires_at"]:
                # Продлеваем существующую подписку
                premium_expires = datetime.fromisoformat(
                    user["premium_expires_at"].replace("Z", "+00:00")
                )
                new_expires = premium_expires + timedelta(days=3)
                new_days = (user["premium_days_left"] or 0) + 3
            else:
                # Новая подписка
                new_expires = datetime.now(timezone.utc) + timedelta(days=3)
                new_days = 3

            # Начисляем бонус
            connection.execute(
                """UPDATE users SET
                    premium = 1,
                    premium_days_left = ?,
                    premium_expires_at = ?,
                    eat_coins = eat_coins + 150,
                    updated_at = ?
                WHERE external_id = ?""",
                (new_days, new_expires.isoformat(), now, external_id),
            )

            connection.commit()

        print(f"[REFERRAL BONUS] {external_id} получил бонус за {count} рефералов!")
        return True

