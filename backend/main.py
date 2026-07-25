"""
FastAPI backend for the crime analytics demo.

Run locally with:
    uvicorn backend.main:app --reload --port 8000
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import Any

import joblib
import pandas as pd
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.append(str(ROOT))

from database.db_helper import get_all_crimes, query_crimes
from models.case_similarity import find_similar_cases

load_dotenv(dotenv_path=ROOT / ".env")

app = FastAPI(title="KSP Crime Analytics API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

risk_model: Any = None
district_enc: Any = None
crime_enc_risk: Any = None

try:
    risk_model = joblib.load(ROOT / "models" / "risk_model.pkl")
    district_enc = joblib.load(ROOT / "models" / "district_encoder.pkl")
    crime_enc_risk = joblib.load(ROOT / "models" / "crime_type_encoder_risk.pkl")
except FileNotFoundError:
    print("⚠️  Risk model not found yet — run `python models/explain.py` first to train it.")

from models.explain import explain_prediction  # noqa: E402


class RiskRequest(BaseModel):
    district: str
    crime_type: str
    month: int
    hour: int
    is_weekend: int = 0
    repeat_offender_count: int = 1


class SimilarCaseRequest(BaseModel):
    description: str
    top_n: int = 3


class NLPQueryRequest(BaseModel):
    query: str


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "message": "Crime Analytics API is running"}


@app.get("/crimes")
def get_crimes(district: str | None = None, crime_type: str | None = None, limit: int = 100) -> list[dict[str, Any]]:
    df = query_crimes(district=district, crime_type=crime_type, limit=limit)
    return df.to_dict(orient="records")


@app.post("/predict-risk")
def predict_risk(req: RiskRequest) -> dict[str, Any]:
    if risk_model is None or district_enc is None or crime_enc_risk is None:
        raise HTTPException(status_code=503, detail="Risk model not trained yet.")

    try:
        district_encoded = district_enc.transform([req.district])[0]
        crime_type_encoded = crime_enc_risk.transform([req.crime_type])[0]
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Unknown district or crime_type value.") from exc

    input_row = pd.DataFrame([
        {
            "district_encoded": district_encoded,
            "crime_type_encoded": crime_type_encoded,
            "month": req.month,
            "hour": req.hour,
            "is_weekend": req.is_weekend,
            "repeat_offender_count": req.repeat_offender_count,
        }
    ])

    return explain_prediction(risk_model, input_row)


@app.post("/similar-cases")
def similar_cases(req: SimilarCaseRequest) -> list[dict[str, Any]]:
    all_cases = get_all_crimes()
    if "description" not in all_cases.columns:
        raise HTTPException(
            status_code=400,
            detail="Dataset has no 'description' column — add one in generate_data.py",
        )
    return find_similar_cases(req.description, all_cases, top_n=req.top_n)


@app.post("/nlp-query")
def nlp_query(req: NLPQueryRequest) -> dict[str, Any]:
    try:
        from groq import Groq
    except ImportError as exc:
        raise HTTPException(status_code=500, detail="groq package is not installed.") from exc

    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not set in .env")

    client = Groq(api_key=api_key)
    prompt = f"""Extract search filters from this query as STRICT JSON only,
no explanation, no markdown. Fields: district (string or null),
crime_type (string or null). Query: \"{req.query}\"
Example output: {{\"district\": \"Mysuru\", \"crime_type\": \"theft\"}}"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0,
    )

    raw = response.choices[0].message.content.strip()
    try:
        filters = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=500, detail=f"Could not parse model output: {raw}") from exc

    results = query_crimes(
        district=filters.get("district"),
        crime_type=filters.get("crime_type"),
        limit=50,
    )
    return {"parsed_filters": filters, "results": results.to_dict(orient="records")}
