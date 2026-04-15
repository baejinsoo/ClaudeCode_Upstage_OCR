import os
import json
from pathlib import Path


def get_data_file() -> Path:
    return Path(os.getenv("DATA_FILE_PATH", "backend/data/expenses.json"))


def load_expenses() -> list:
    data_file = get_data_file()
    if not data_file.exists() or data_file.stat().st_size == 0:
        return []
    with open(data_file, "r", encoding="utf-8") as f:
        return json.load(f)


def save_expenses(expenses: list) -> None:
    data_file = get_data_file()
    data_file.parent.mkdir(parents=True, exist_ok=True)
    with open(data_file, "w", encoding="utf-8") as f:
        json.dump(expenses, f, ensure_ascii=False, indent=2)
