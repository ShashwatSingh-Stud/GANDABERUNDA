from __future__ import annotations

import random
from pathlib import Path

import pandas as pd
from faker import Faker

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT = ROOT / "data" / "crime_data.csv"

DISTRICTS = [
    "Bengaluru Urban",
    "Mysuru",
    "Mangaluru",
    "Hubli",
    "Shivamogga",
    "Tumakuru",
    "Davanagere",
    "Kalaburagi",
    "Vijayapura",
    "Udupi",
]

CRIME_TYPES = ["theft", "assault", "cybercrime", "fraud", "vehicle_theft"]

COORDINATES = {
    "Bengaluru Urban": (12.9716, 77.5946),
    "Mysuru": (12.2958, 76.6394),
    "Mangaluru": (12.9141, 74.8560),
    "Hubli": (15.3647, 75.1240),
    "Shivamogga": (13.9299, 75.5682),
    "Tumakuru": (13.3409, 77.1173),
    "Davanagere": (14.4644, 75.9215),
    "Kalaburagi": (17.3297, 76.8343),
    "Vijayapura": (16.8302, 75.7100),
    "Udupi": (13.3409, 74.7421),
}


def generate_crime_data(n: int = 5000, output_path: str | Path | None = None) -> pd.DataFrame:
    fake = Faker("en_IN")
    if output_path is None:
        output_path = DEFAULT_OUTPUT
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    rows = []
    for idx in range(n):
        district = random.choice(DISTRICTS)
        crime_type = random.choice(CRIME_TYPES)
        base_lat, base_lon = COORDINATES[district]
        latitude = round(base_lat + random.uniform(-0.15, 0.15), 6)
        longitude = round(base_lon + random.uniform(-0.2, 0.2), 6)
        month = random.randint(1, 12)
        hour = random.randint(0, 23)
        status = random.choice(["open", "closed"])
        date = fake.date_between(start_date="-365d", end_date="today")
        description = f"{crime_type.title()} reported near {district.lower()} by {fake.name()}"
        rows.append(
            {
                "fir_id": f"FIR-{idx + 1:05d}",
                "date": date,
                "time": f"{hour:02d}:00",
                "district": district,
                "crime_type": crime_type,
                "latitude": latitude,
                "longitude": longitude,
                "accused_id": fake.bothify(text="ACC-####"),
                "status": status,
                "description": description,
                "month": month,
                "hour": hour,
            }
        )

    df = pd.DataFrame(rows)
    df.to_csv(output_path, index=False)
    return df


if __name__ == "__main__":
    generate_crime_data()
    print(f"Synthetic crime dataset created at {DEFAULT_OUTPUT}")
