from __future__ import annotations

from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
import shap
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CSV = ROOT / "data" / "crime_data.csv"
DEFAULT_MODEL = ROOT / "models" / "risk_model.pkl"
DEFAULT_DISTRICT_ENCODER = ROOT / "models" / "district_encoder.pkl"
DEFAULT_CRIME_ENCODER = ROOT / "models" / "crime_type_encoder_risk.pkl"

FEATURE_COLUMNS = [
    "district_encoded",
    "crime_type_encoded",
    "month",
    "hour",
    "is_weekend",
    "repeat_offender_count",
]


def prepare_features(df: pd.DataFrame):
    df = df.copy()

    district_enc = LabelEncoder()
    crime_enc = LabelEncoder()
    df["district_encoded"] = district_enc.fit_transform(df["district"])
    df["crime_type_encoded"] = crime_enc.fit_transform(df["crime_type"])

    df["date"] = pd.to_datetime(df["date"])
    df["month"] = df["date"].dt.month
    df["is_weekend"] = (df["date"].dt.dayofweek >= 5).astype(int)

    if "time" in df.columns:
        df["hour"] = pd.to_datetime(df["time"], format="%H:%M:%S", errors="coerce").dt.hour.fillna(12).astype(int)
    else:
        df["hour"] = 12

    if "repeat_offender_count" not in df.columns:
        if "accused_id" in df.columns:
            counts = df["accused_id"].value_counts()
            df["repeat_offender_count"] = df["accused_id"].map(counts)
        else:
            df["repeat_offender_count"] = 1

    target = df.groupby(["district", "month"])["district"].transform("count")
    target = target.rename("risk_score")

    return df[FEATURE_COLUMNS], target, district_enc, crime_enc


def train_risk_model(csv_path: str | Path | None = None):
    csv_path = Path(csv_path or DEFAULT_CSV)
    df = pd.read_csv(csv_path)
    X, y, district_enc, crime_enc = prepare_features(df)

    model = RandomForestRegressor(n_estimators=200, max_depth=8, random_state=42)
    model.fit(X, y)

    DEFAULT_MODEL.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, DEFAULT_MODEL)
    joblib.dump(district_enc, DEFAULT_DISTRICT_ENCODER)
    joblib.dump(crime_enc, DEFAULT_CRIME_ENCODER)

    print("✅ Risk model saved to models/risk_model.pkl")
    return model, X, district_enc, crime_enc


def explain_prediction(model, input_row: pd.DataFrame) -> dict[str, Any]:
    explainer = shap.TreeExplainer(model)
    shap_values = explainer(input_row)

    contributions = dict(zip(input_row.columns, shap_values.values[0]))
    top3 = dict(sorted(contributions.items(), key=lambda x: abs(x[1]), reverse=True)[:3])
    top3 = {k: round(float(v), 2) for k, v in top3.items()}

    prediction = float(model.predict(input_row)[0])

    return {
        "predicted_risk_score": round(prediction, 2),
        "top_factors": top3,
    }


if __name__ == "__main__":
    model, X_sample, _, _ = train_risk_model()
    sample_row = X_sample.iloc[[0]]
    result = explain_prediction(model, sample_row)

    print("\n--- Sample Explanation Output ---")
    print(result)
