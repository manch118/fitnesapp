"""
Запуск FastAPI сервера + Telegram бота
Просто запустите: python run.py
"""
import asyncio
import os
import sys
from pathlib import Path
from subprocess import Popen, PIPE
import io

# Устанавливаем UTF-8 для всех I/O операций ДО всего
os.environ['PYTHONUTF8'] = '1'
os.environ['PYTHONIOENCODING'] = 'utf-8'

# Исправляем кодировку для Windows
if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

from aiogram import Bot, Dispatcher, types
from aiogram.filters import CommandStart
from aiogram.types import WebAppInfo, InlineKeyboardMarkup, InlineKeyboardButton
from aiogram.types import SuccessfulPayment


# ==================== ЗАГРУЗКА .ENV ====================
env_path = Path(__file__).parent / ".env"
if env_path.exists():
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if "=" in line and not line.startswith("#"):
                key, value = line.split("=", 1)
                os.environ[key.strip()] = value.strip().strip('"').strip("'")


# ==================== НАСТРОЙКИ ====================
TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")
WEBAPP_URL = os.getenv("TELEGRAM_WEBAPP_URL", "").rstrip("/")
BUTTON_TEXT = os.getenv("TELEGRAM_APP_BUTTON_TEXT", "🚀 Открыть EathWM") or "🚀 Открыть EathWM"
APP_HOST = os.getenv("APP_HOST", "127.0.0.1")
APP_PORT = int(os.getenv("APP_PORT", "8000"))


# ==================== TELEGRAM BOT ====================
async def cmd_start(message: types.Message):
    # Обработка реферальной ссылки
    # Извлекаем аргумент из команды /start ref_XXXXX
    referrer_id = None
    if message.text:
        parts = message.text.split()
        if len(parts) > 1 and parts[1].startswith("ref_"):
            referrer_id = parts[1].replace("ref_", "")

    if referrer_id:
        new_user_id = str(message.from_user.id)

        # Импортируем store для обработки реферала
        from backend_store import BackendStore
        from pathlib import Path
        store = BackendStore(Path(__file__).parent)

        try:
            store.apply_referral(referrer_id, new_user_id)
        except Exception as e:
            print(f"Referral error: {e}")

    keyboard = InlineKeyboardMarkup(
        inline_keyboard=[[
            InlineKeyboardButton(text=BUTTON_TEXT, web_app=WebAppInfo(url=WEBAPP_URL))
        ]]
    )
    await message.answer(
        f"👋 Привет! Нажмите кнопку ниже:",
        reply_markup=keyboard
    )


async def handle_successful_payment(message: types.Message):
    """Обработка успешного платежа."""
    if not message.successful_payment:
        return
    
    payment = message.successful_payment
    payload = payment.invoice_payload
    
    # Импортируем store для обработки платежа
    from backend_store import BackendStore
    from pathlib import Path
    store = BackendStore(Path(__file__).parent)
    
    try:
        # Обрабатываем payload для покупки монет
        if payload.startswith("coins:"):
            parts = payload.split(":")
            if len(parts) == 3:
                coins_amount = int(parts[1])
                ext_id = parts[2]
                store.add_coins(ext_id, coins_amount)
                print(f"✅ Добавлено {coins_amount} монет пользователю {ext_id}")
                
                # Отправляем уведомление пользователю
                await message.answer(f"✅ Успешно оплачено {coins_amount} EatCoins! Спасибо за покупку.")
        # Обрабатываем payload для premium
        elif payload.startswith("premium:"):
            # Логика для premium подписки
            pass
    except Exception as e:
        print(f"Ошибка обработки платежа: {e}")
        await message.answer("⚠️ Произошла ошибка при обработке платежа. Пожалуйста, обратитесь в поддержку.")


async def run_bot():
    if not TOKEN:
        print("❌ Нет TELEGRAM_BOT_TOKEN в .env")
        return

    bot = Bot(token=TOKEN)
    dp = Dispatcher()
    dp.message.register(cmd_start, CommandStart())
    dp.message.register(handle_successful_payment, lambda msg: msg.successful_payment is not None)

    print("🤖 Telegram бот запущен")
    print()
    
    # Добавляем обработку конфликта ботов
    import time
    max_retries = 5
    retry_count = 0
    
    while retry_count < max_retries:
        try:
            await dp.start_polling(bot)
            break
        except Exception as e:
            error_msg = str(e)
            if "Conflict" in error_msg or "terminated by other" in error_msg:
                retry_count += 1
                print(f"⚠️ Конфликт ботов обнаружен! Попытка {retry_count}/{max_retries}")
                print("💡 Возможно, другой экземпляр бота уже запущен.")
                print("💡 Попробуйте закрыть другие терминалы с ботом и перезапустить.")
                
                if retry_count < max_retries:
                    # Ждём немного и пробуем снова
                    time.sleep(2)
                else:
                    print("❌ Достигнуто максимальное количество попыток. Бот пропущен.")
                    print("   Приложение всё ещё работает на http://localhost:8000")
                    break
            else:
                raise
    
    try:
        await bot.session.close()
    except Exception:
        pass


# ==================== ЗАПУСК ====================
def main():
    print("=" * 60)
    print("🚀 EathWM - Запуск приложения")
    print("=" * 60)
    print(f"📌 Web App URL: {WEBAPP_URL}")
    print(f"📌 Бот: @EathWMBot")
    print(f"📌 Сервер: http://{APP_HOST}:{APP_PORT}")
    print("=" * 60)
    print()
    
    # Запускаем сервер как отдельный процесс
    print("🌐 Запуск сервера...")
    server_proc = Popen(
        [sys.executable, "-m", "uvicorn", "app:app", "--host", APP_HOST, "--port", str(APP_PORT)],
        cwd=str(Path(__file__).parent),
        stdout=None,  # Показываем вывод сервера в терминале
        stderr=None
    )
    
    # Ждём запуска сервера
    import time
    for i in range(10):
        time.sleep(0.5)
        try:
            import urllib.request
            urllib.request.urlopen(f"http://{APP_HOST}:{APP_PORT}/health", timeout=1)
            print("✅ Сервер работает!")
            break
        except Exception:
            pass
    else:
        print("⚠️ Сервер не отвечает, продолжаем...")
    
    print()
    print("=" * 60)
    print("✅ ВСЁ ЗАПУЩЕНО!")
    print("=" * 60)
    print()
    print("Теперь:")
    print("  1. Откройте @EathWMBot в Telegram")
    print("  2. Нажмите /start или кнопку Menu")
    print("  3. Или используйте браузер: http://localhost:8000")
    print()
    print("Нажмите Ctrl+C для остановки")
    print("=" * 60)
    print()
    
    # Запускаем бота (с обработкой конфликта)
    bot_started = False
    try:
        asyncio.run(run_bot())
        bot_started = True
    except KeyboardInterrupt:
        print("\n⛔ Остановлено")
    except Exception as e:
        print(f"⚠️ Ошибка бота: {e}")
        print("💡 Приложение всё ещё работает на http://localhost:8000")
    finally:
        server_proc.terminate()
        server_proc.wait()


if __name__ == "__main__":
    main()
