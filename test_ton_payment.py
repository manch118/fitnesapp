#!/usr/bin/env python3
"""
Тест TON оплаты - проверка всех компонентов
"""
import os
import sys

def check_env():
    """Проверка .env файла"""
    print("=" * 60)
    print("1. ПРОВЕРКА .ENV ФАЙЛА")
    print("=" * 60)

    ton_address = os.getenv("TON_WALLET_ADDRESS", "")

    if not ton_address:
        print("❌ TON_WALLET_ADDRESS не найден в .env")
        return False

    if ton_address.startswith("EQD000") or "ВАШ_АДРЕС" in ton_address:
        print(f"❌ TON_WALLET_ADDRESS содержит заглушку: {ton_address[:20]}...")
        print("   Замените на реальный адрес кошелька!")
        return False

    if not (ton_address.startswith("EQ") or ton_address.startswith("UQ")):
        print(f"❌ Неверный формат адреса: {ton_address[:20]}...")
        print("   TON адрес должен начинаться с EQ или UQ")
        return False

    if len(ton_address) != 48:
        print(f"⚠️  Длина адреса {len(ton_address)} символов (обычно 48)")

    print(f"✅ TON_WALLET_ADDRESS настроен: {ton_address[:10]}...{ton_address[-6:]}")
    return True

def check_backend():
    """Проверка backend кода"""
    print("\n" + "=" * 60)
    print("2. ПРОВЕРКА BACKEND")
    print("=" * 60)

    try:
        from backend_store import BackendStore
        print("✅ BackendStore импортирован")

        # Проверяем наличие метода verify_ton_transaction
        if hasattr(BackendStore, 'verify_ton_transaction'):
            print("✅ Метод verify_ton_transaction найден")
        else:
            print("❌ Метод verify_ton_transaction не найден")
            return False

        # Проверяем наличие метода activate_premium
        if hasattr(BackendStore, 'activate_premium'):
            print("✅ Метод activate_premium найден")
        else:
            print("❌ Метод activate_premium не найден")
            return False

        return True
    except Exception as e:
        print(f"❌ Ошибка импорта: {e}")
        return False

def check_database():
    """Проверка структуры БД"""
    print("\n" + "=" * 60)
    print("3. ПРОВЕРКА БАЗЫ ДАННЫХ")
    print("=" * 60)

    try:
        import sqlite3
        from pathlib import Path

        db_path = Path(__file__).parent / "eathwm.db"
        if not db_path.exists():
            print("⚠️  База данных не найдена (будет создана при первом запуске)")
            return True

        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()

        # Проверяем таблицу payments
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='payments'")
        if cursor.fetchone():
            print("✅ Таблица payments существует")

            # Проверяем структуру
            cursor.execute("PRAGMA table_info(payments)")
            columns = {row[1] for row in cursor.fetchall()}
            required = {'id', 'external_id', 'payment_method', 'transaction_hash', 'amount', 'days', 'status', 'created_at'}

            if required.issubset(columns):
                print("✅ Структура таблицы payments корректна")
            else:
                missing = required - columns
                print(f"❌ Отсутствуют колонки: {missing}")
                conn.close()
                return False
        else:
            print("⚠️  Таблица payments не найдена (будет создана при первом запуске)")

        conn.close()
        return True
    except Exception as e:
        print(f"❌ Ошибка проверки БД: {e}")
        return False

def check_frontend():
    """Проверка frontend кода"""
    print("\n" + "=" * 60)
    print("4. ПРОВЕРКА FRONTEND")
    print("=" * 60)

    try:
        from pathlib import Path

        main_js = Path(__file__).parent / "src" / "main.js"
        if not main_js.exists():
            print("❌ Файл src/main.js не найден")
            return False

        content = main_js.read_text(encoding='utf-8')

        # Проверяем наличие функции buyTariff
        if 'window.buyTariff' in content:
            print("✅ Функция window.buyTariff найдена")
        else:
            print("❌ Функция window.buyTariff не найдена")
            return False

        # Проверяем наличие TON Connect логики
        if 'tonConnectUI' in content:
            print("✅ TON Connect UI интегрирован")
        else:
            print("❌ TON Connect UI не найден")
            return False

        # Проверяем наличие функции getTxHashFromBoc
        if 'getTxHashFromBoc' in content:
            print("✅ Функция getTxHashFromBoc найдена")
        else:
            print("❌ Функция getTxHashFromBoc не найдена")
            return False

        # Проверяем что нет старой заглушки
        if 'alert(`TON оплата' in content:
            print("⚠️  Найдена старая заглушка alert() - возможно код не обновлён")

        return True
    except Exception as e:
        print(f"❌ Ошибка проверки frontend: {e}")
        return False

def check_index_html():
    """Проверка index.html"""
    print("\n" + "=" * 60)
    print("5. ПРОВЕРКА INDEX.HTML")
    print("=" * 60)

    try:
        from pathlib import Path

        index_html = Path(__file__).parent / "index.html"
        if not index_html.exists():
            print("❌ Файл index.html не найден")
            return False

        content = index_html.read_text(encoding='utf-8')

        # Проверяем подключение TON Connect SDK
        if '@tonconnect/ui' in content:
            print("✅ TON Connect SDK подключен")
        else:
            print("❌ TON Connect SDK не подключен")
            return False

        return True
    except Exception as e:
        print(f"❌ Ошибка проверки index.html: {e}")
        return False

def main():
    import sys
    import io

    # Исправляем кодировку для Windows
    if sys.platform == 'win32':
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

    print("\n[ПРОВЕРКА TON ОПЛАТЫ]\n")

    # Загружаем .env
    try:
        from dotenv import load_dotenv
        load_dotenv()
    except ImportError:
        print("⚠️  python-dotenv не установлен, читаем .env вручную")
        from pathlib import Path
        env_file = Path(__file__).parent / ".env"
        if env_file.exists():
            for line in env_file.read_text().splitlines():
                if '=' in line and not line.startswith('#'):
                    key, value = line.split('=', 1)
                    os.environ[key.strip()] = value.strip()

    results = []

    results.append(("ENV файл", check_env()))
    results.append(("Backend", check_backend()))
    results.append(("База данных", check_database()))
    results.append(("Frontend", check_frontend()))
    results.append(("Index.html", check_index_html()))

    # Итоги
    print("\n" + "=" * 60)
    print("ИТОГИ ПРОВЕРКИ")
    print("=" * 60)

    for name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {name}")

    all_passed = all(result for _, result in results)

    print("\n" + "=" * 60)
    if all_passed:
        print("[OK] ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ!")
        print("=" * 60)
        print("\n[ЧТО ДАЛЬШЕ]:")
        print("1. Запусти сервер: python run.py")
        print("2. Открой приложение в Telegram")
        print("3. Перейди в Premium (💎)")
        print("4. Выбери вкладку TON")
        print("5. Нажми на тариф и протестируй оплату")
        print("\n[OK] Всё готово к работе!")
        return 0
    else:
        print("[FAIL] ЕСТЬ ОШИБКИ - ИСПРАВЬ ИХ ПЕРЕД ЗАПУСКОМ")
        print("=" * 60)
        return 1

if __name__ == "__main__":
    sys.exit(main())
