"""SQLite helpers for loading and querying the crime dataset."""

from __future__ import annotations

import sqlite3
from pathlib import Path
from typing import Any

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DB_PATH = ROOT / "database" / "crime.db"
CSV_PATH = ROOT / "data" / "crime_data.csv"


def setup_database(csv_path: str | Path | None = None, db_path: str | Path | None = None) -> Path:
    csv_path = Path(csv_path or CSV_PATH)
    db_path = Path(db_path or DB_PATH)
    db_path.parent.mkdir(parents=True, exist_ok=True)

    if not csv_path.exists():
        raise FileNotFoundError(f"Crime CSV not found at {csv_path}")

    df = pd.read_csv(csv_path)
    conn = sqlite3.connect(db_path)
    df.to_sql("crimes", conn, if_exists="replace", index=False)
    conn.commit()
    conn.close()
    return db_path


def _ensure_database_exists() -> Path:
    if not DB_PATH.exists():
        return setup_database()
    return DB_PATH


def query_crimes(
    district: str | None = None,
    crime_type: str | None = None,
    limit: int = 100,
    db_path: str | Path | None = None,
) -> pd.DataFrame:
    db_path = Path(db_path or _ensure_database_exists())
    conn = sqlite3.connect(db_path)
    query = "SELECT * FROM crimes WHERE 1=1"
    params: list[Any] = []

    if district:
        query += " AND district = ?"
        params.append(district)
    if crime_type:
        query += " AND crime_type = ?"
        params.append(crime_type)

    query += f" LIMIT {int(limit)}"
    result = pd.read_sql(query, conn, params=params)
    conn.close()
    return result


def get_all_crimes() -> pd.DataFrame:
    return query_crimes(limit=10000)
