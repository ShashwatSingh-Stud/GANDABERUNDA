import sys
import tempfile
import unittest
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from data.generate_data import generate_crime_data
from database.db_setup import query_crimes, setup_database
from models.explain import explain_prediction, prepare_features, train_risk_model
from models.train_clustering import train_clustering_model


class CrimeAnalyticsTests(unittest.TestCase):
    def test_generate_crime_data_creates_csv(self):
        with tempfile.TemporaryDirectory() as tmp_dir:
            output_path = Path(tmp_dir) / "crime_data.csv"
            df = generate_crime_data(120, output_path=str(output_path))

            self.assertTrue(output_path.exists())
            self.assertGreaterEqual(len(df), 1)
            self.assertIn("district", df.columns)
            self.assertIn("crime_type", df.columns)

    def test_setup_database_creates_table_and_query(self):
        with tempfile.TemporaryDirectory() as tmp_dir:
            input_path = Path(tmp_dir) / "crime_data.csv"
            db_path = Path(tmp_dir) / "crime.db"

            generate_crime_data(120, output_path=str(input_path))
            setup_database(csv_path=str(input_path), db_path=str(db_path))
            rows = query_crimes(db_path=str(db_path), district="Bengaluru Urban")

            self.assertTrue(db_path.exists())
            self.assertGreaterEqual(len(rows), 1)

    def test_train_clustering_model_creates_cluster_output(self):
        with tempfile.TemporaryDirectory() as tmp_dir:
            input_path = Path(tmp_dir) / "crime_data.csv"
            output_path = Path(tmp_dir) / "crime_data_with_clusters.csv"
            model_path = Path(tmp_dir) / "clustering_model.pkl"
            encoder_path = Path(tmp_dir) / "crime_type_encoder.pkl"
            scaler_path = Path(tmp_dir) / "cluster_scaler.pkl"

            generate_crime_data(120, output_path=str(input_path))
            train_clustering_model(
                csv_path=str(input_path),
                output_csv_path=str(output_path),
                model_path=str(model_path),
                encoder_path=str(encoder_path),
                scaler_path=str(scaler_path),
            )

            self.assertTrue(output_path.exists())
            self.assertTrue(model_path.exists())
            self.assertTrue(encoder_path.exists())
            self.assertTrue(scaler_path.exists())

            clustered_df = pd.read_csv(output_path)
            self.assertIn("cluster", clustered_df.columns)

    def test_risk_model_and_explainability_work(self):
        with tempfile.TemporaryDirectory() as tmp_dir:
            input_path = Path(tmp_dir) / "crime_data.csv"
            generate_crime_data(120, output_path=str(input_path))

            model, features, _, _ = train_risk_model(csv_path=str(input_path))
            explanation = explain_prediction(model, features.iloc[[0]])

            self.assertTrue(hasattr(model, "predict"))
            self.assertIn("predicted_risk_score", explanation)
            self.assertIn("top_factors", explanation)
            self.assertGreaterEqual(len(explanation["top_factors"]), 1)


if __name__ == "__main__":
    unittest.main()
