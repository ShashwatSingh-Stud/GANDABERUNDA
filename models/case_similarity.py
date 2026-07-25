from __future__ import annotations

from pathlib import Path
from typing import Any

import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CSV = ROOT / "data" / "crime_data.csv"
DEFAULT_MODEL = ROOT / "models" / "case_similarity_model.pkl"


def train_case_similarity_model(all_cases_df: pd.DataFrame, model_path: str | Path | None = None) -> dict[str, Any]:
    if not isinstance(all_cases_df, pd.DataFrame):
        raise TypeError("all_cases_df must be a pandas DataFrame")
    if "description" not in all_cases_df.columns:
        raise ValueError("all_cases_df must have a 'description' column.")

    df = all_cases_df.dropna(subset=["description"]).reset_index(drop=True)
    vectorizer = TfidfVectorizer(stop_words="english")
    vectorizer.fit(df["description"].tolist())

    payload = {
        "vectorizer": vectorizer,
        "data": df[["fir_id", "district", "crime_type", "description"]].copy(),
    }

    model_path = Path(model_path or DEFAULT_MODEL)
    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(payload, model_path)
    return payload


def load_case_similarity_model(model_path: str | Path | None = None) -> dict[str, Any]:
    model_path = Path(model_path or DEFAULT_MODEL)
    return joblib.load(model_path)


def find_similar_cases(
    new_case_desc: str,
    all_cases_df: pd.DataFrame,
    top_n: int = 3,
    model_path: str | Path | None = None,
    model: dict[str, Any] | None = None,
) -> list[dict[str, Any]]:
    if "description" not in all_cases_df.columns:
        raise ValueError("all_cases_df must have a 'description' column.")

    if model is None and model_path is not None:
        model = load_case_similarity_model(model_path)

    if model is not None and isinstance(model, dict) and "vectorizer" in model:
        df = model["data"].copy()
        vectorizer = model["vectorizer"]
    else:
        df = all_cases_df.dropna(subset=["description"]).reset_index(drop=True)
        vectorizer = TfidfVectorizer(stop_words="english")

    corpus = df["description"].tolist() + [new_case_desc]
    tfidf_matrix = vectorizer.fit_transform(corpus) if model is None and model_path is None else vectorizer.transform(corpus)

    similarity_scores = cosine_similarity(tfidf_matrix[-1], tfidf_matrix[:-1])[0]

    df = df.copy()
    df["similarity_score"] = similarity_scores
    top_matches = df.sort_values("similarity_score", ascending=False).head(top_n)

    results = []
    for _, row in top_matches.iterrows():
        results.append(
            {
                "fir_id": row.get("fir_id", "N/A"),
                "district": row.get("district", "N/A"),
                "crime_type": row.get("crime_type", "N/A"),
                "description": row["description"],
                "similarity_score": round(float(row["similarity_score"]), 3),
            }
        )
    return results


def load_case_data(csv_path: str | Path | None = None) -> pd.DataFrame:
    csv_path = Path(csv_path or DEFAULT_CSV)
    return pd.read_csv(csv_path)


if __name__ == "__main__":
    sample_data = pd.DataFrame(
        {
            "fir_id": ["FIR001", "FIR002", "FIR003", "FIR004"],
            "district": ["Bengaluru Urban", "Mysuru", "Bengaluru Urban", "Hubli"],
            "crime_type": ["theft", "fraud", "theft", "cybercrime"],
            "description": [
                "Mobile phone snatched near bus stand late at night",
                "Online loan app fraud, victim transferred money via UPI",
                "Chain snatching near market area during evening hours",
                "Victim's bank OTP shared after phishing call",
            ],
        }
    )

    train_case_similarity_model(sample_data)
    matches = find_similar_cases("Gold chain snatched from woman near bus stop at night", sample_data, top_n=2)
    print("--- Similar Cases Found ---")
    for match in matches:
        print(match)
