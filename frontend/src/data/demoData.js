// Fallback fixtures so the UI is fully demoable even before the
// FastAPI backend is running or reachable. Shapes mirror the real
// API responses documented in the backend README exactly.

export const DISTRICTS = [
  'Bengaluru Urban', 'Mysuru', 'Mangaluru', 'Hubballi-Dharwad',
  'Belagavi', 'Kalaburagi', 'Ballari', 'Shivamogga', 'Tumakuru', 'Udupi',
];

export const CRIME_TYPES = [
  'theft', 'robbery', 'burglary', 'assault', 'chain snatching', 'vehicle theft',
];

export const demoCrimes = [
  { fir_id: 'FIR-2026-1042', district: 'Bengaluru Urban', crime_type: 'chain snatching', hour: 21, is_weekend: 1, summary: 'Two riders snatched gold chain near bus stand.' },
  { fir_id: 'FIR-2026-0997', district: 'Mysuru', crime_type: 'theft', hour: 22, is_weekend: 1, summary: 'Nighttime snatching near commercial hub.' },
  { fir_id: 'FIR-2026-0955', district: 'Mangaluru', crime_type: 'burglary', hour: 3, is_weekend: 0, summary: 'Residential break-in, entry via rear window.' },
  { fir_id: 'FIR-2025-0812', district: 'Hubballi-Dharwad', crime_type: 'vehicle theft', hour: 1, is_weekend: 0, summary: 'Two-wheeler reported missing from parking lot.' },
  { fir_id: 'FIR-2025-0764', district: 'Belagavi', crime_type: 'robbery', hour: 23, is_weekend: 1, summary: 'Armed robbery involving sharp weapon, two suspects.' },
  { fir_id: 'FIR-2025-0701', district: 'Kalaburagi', crime_type: 'assault', hour: 20, is_weekend: 0, summary: 'Altercation outside market escalated to assault.' },
];

export const demoRiskResponse = {
  status: 'success',
  predicted_risk_score: 63.4,
  risk_category: 'MODERATE-HIGH RISK',
  top_factors: {
    hour: 18.2,
    repeat_offender_count: 12.5,
    district_encoded: 9.1,
  },
  explanation_text:
    'Risk score is primarily elevated due to late-night time window (22:00) and 3 prior repeat offender occurrences in Mysuru.',
};

export const demoSimilarCases = {
  matched_cases: [
    { fir_id: 'FIR-2025-482', district: 'Mysuru', crime_type: 'theft', similarity_score: 0.942, summary: 'Nighttime snatching by two riders on motorcycle near commercial hub.' },
    { fir_id: 'FIR-2024-112', district: 'Mysuru', crime_type: 'robbery', similarity_score: 0.885, summary: 'Robbery involving sharp weapon and two suspects on two-wheeler.' },
  ],
};

export const demoNlpResponse = {
  parsed_filters: { district: 'Mysuru', crime_type: 'theft', hour_min: 22, hour_max: 4 },
  results_count: 14,
  records: demoCrimes.slice(0, 3),
};
