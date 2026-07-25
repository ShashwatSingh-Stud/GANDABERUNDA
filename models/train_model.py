from __future__ import annotations

from pathlib import Path

import joblib
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "data" / "crime_data.csv"
HOTSPOT_MODEL_PATH = ROOT / "models" / "hotspot_model.joblib"
CLUSTER_MODEL_PATH = ROOT / "models" / "clustering_model.pkl"


def train_models(csv_path: str | Path | None = None) -> tuple[Path, Path]:
    csv_path = Path(csv_path or DATA_PATH)
    df = pd.read_csv(csv_path)

    if df.empty:
        raise ValueError("No crime data available to train models")

    monthly_counts = (
        df.groupby(["district", "crime_type", "month"])
        .size()
        .reset_index(name="incident_count")
    )
    feature_columns = ["district", "crime_type", "month"]
    feature_frame = pd.get_dummies(monthly_counts[feature_columns], columns=["district", "crime_type"], dtype=int)

    model = RandomForestRegressor(n_estimators=120, random_state=42)
    model.fit(feature_frame, monthly_counts["incident_count"])

    payload = {
        "model": model,
        "feature_columns": feature_frame.columns.tolist(),
    }
    joblib.dump(payload, HOTSPOT_MODEL_PATH)

    clustering_frame = df[["latitude", "longitude"]].dropna()
    kmeans = KMeans(n_clusters=5, random_state=42)
    kmeans.fit(clustering_frame)
    joblib.dump(kmeans, CLUSTER_MODEL_PATH)

    preds = model.predict(feature_frame)
    mse = mean_squared_error(monthly_counts["incident_count"], preds)
    print(f"Trained hotspot model with MSE {mse:.2f}")
    return HOTSPOT_MODEL_PATH, CLUSTER_MODEL_PATH


if __name__ == "__main__":
    train_models()
