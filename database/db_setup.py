from __future__ import annotations

import sqlite3
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CSV = ROOT / "data" / "crime_data.csv"
DEFAULT_DB = ROOT / "database" / "crime.db"


def setup_database(csv_path: str | Path | None = None, db_path: str | Path | None = None) -> str:
    csv_path = Path(csv_path or DEFAULT_CSV)
    db_path = Path(db_path or DEFAULT_DB)
    db_path.parent.mkdir(parents=True, exist_ok=True)

    df = pd.read_csv(csv_path)
    conn = sqlite3.connect(db_path)
    df.to_sql("crimes", conn, if_exists="replace", index=False)
    conn.commit()
    conn.close()
    return str(db_path)


def query_crimes(
    db_path: str | Path | None = None,
    district: str | None = None,
    crime_type: str | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
) -> pd.DataFrame:
    db_path = Path(db_path or DEFAULT_DB)
    conn = sqlite3.connect(db_path)
    query = "SELECT * FROM crimes WHERE 1=1"
    if district:
        query += f" AND district='{district}'"
    if crime_type:
        query += f" AND crime_type='{crime_type}'"
    if start_date:
        query += f" AND date >= '{start_date}'"
    if end_date:
        query += f" AND date <= '{end_date}'"
    result = pd.read_sql(query, conn)
    conn.close()
    return result
