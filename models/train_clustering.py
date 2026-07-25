from __future__ import annotations

from pathlib import Path

import joblib
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import LabelEncoder, StandardScaler

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CSV = ROOT / "data" / "crime_data.csv"
DEFAULT_OUTPUT_CSV = ROOT / "data" / "crime_data_with_clusters.csv"
DEFAULT_MODEL = ROOT / "models" / "clustering_model.pkl"
DEFAULT_ENCODER = ROOT / "models" / "crime_type_encoder.pkl"
DEFAULT_SCALER = ROOT / "models" / "cluster_scaler.pkl"


def train_clustering_model(
    csv_path: str | Path | None = None,
    output_csv_path: str | Path | None = None,
    model_path: str | Path | None = None,
    encoder_path: str | Path | None = None,
    scaler_path: str | Path | None = None,
) -> tuple[pd.DataFrame, Path, Path, Path]:
    csv_path = Path(csv_path or DEFAULT_CSV)
    output_csv_path = Path(output_csv_path or DEFAULT_OUTPUT_CSV)
    model_path = Path(model_path or DEFAULT_MODEL)
    encoder_path = Path(encoder_path or DEFAULT_ENCODER)
    scaler_path = Path(scaler_path or DEFAULT_SCALER)

    output_csv_path.parent.mkdir(parents=True, exist_ok=True)
    model_path.parent.mkdir(parents=True, exist_ok=True)
    encoder_path.parent.mkdir(parents=True, exist_ok=True)
    scaler_path.parent.mkdir(parents=True, exist_ok=True)

    df = pd.read_csv(csv_path)
    required_cols = ["crime_type", "latitude", "longitude"]
    for col in required_cols:
        if col not in df.columns:
            raise ValueError(f"Column '{col}' not found in {csv_path}. Check your dataset.")

    le = LabelEncoder()
    df["crime_type_encoded"] = le.fit_transform(df["crime_type"])
    joblib.dump(le, encoder_path)

    features = df[["crime_type_encoded", "latitude", "longitude"]]
    scaler = StandardScaler()
    scaled_features = scaler.fit_transform(features)
    joblib.dump(scaler, scaler_path)

    kmeans = KMeans(n_clusters=5, random_state=42, n_init=10)
    df["cluster"] = kmeans.fit_predict(scaled_features)
    joblib.dump(kmeans, model_path)

    df.to_csv(output_csv_path, index=False)

    print("✅ Clustering model trained and saved to models/clustering_model.pkl")
    print("✅ Encoder saved to models/crime_type_encoder.pkl")
    print("✅ Scaler saved to models/cluster_scaler.pkl")

    summary = df.groupby("cluster").agg(
        total_cases=("crime_type", "count"),
        top_crime_type=("crime_type", lambda x: x.mode()[0]),
        avg_lat=("latitude", "mean"),
        avg_lng=("longitude", "mean"),
    ).reset_index()
    print(summary)
    print(f"\n✅ Updated dataset with cluster labels saved to {output_csv_path}")

    return df, model_path, encoder_path, scaler_path


if __name__ == "__main__":
    train_clustering_model()
