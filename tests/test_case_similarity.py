import sys
import unittest
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from models.case_similarity import find_similar_cases, train_case_similarity_model


class CaseSimilarityTests(unittest.TestCase):
    def test_find_similar_cases_returns_top_matches(self):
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

        matches = find_similar_cases("Gold chain snatched from woman near bus stop at night", sample_data, top_n=2)

        self.assertGreaterEqual(len(matches), 1)
        self.assertIn("similarity_score", matches[0])

    def test_train_case_similarity_model_creates_pickle(self):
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

        with self.assertRaises(TypeError):
            train_case_similarity_model("not-a-dataframe")

        import tempfile
        from pathlib import Path

        with tempfile.TemporaryDirectory() as tmp_dir:
            model_path = Path(tmp_dir) / "case_similarity_model.pkl"
            train_case_similarity_model(sample_data, model_path=str(model_path))
            self.assertTrue(model_path.exists())


if __name__ == "__main__":
    unittest.main()
