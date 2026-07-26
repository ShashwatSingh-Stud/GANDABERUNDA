// Central API client for the KSP Crime Intelligence backend.
// All base configuration lives in one place so swapping environments
// (local dev -> deployed backend) only ever requires changing .env

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || body.message || detail;
    } catch {
      /* response wasn't JSON, keep statusText */
    }
    throw new Error(detail || `Request failed with status ${res.status}`);
  }

  return res.json();
}

export const api = {
  baseUrl: BASE_URL,

  health: () => request('/health'),

  getCrimes: ({ district, crime_type, limit = 25 } = {}) => {
    const params = new URLSearchParams();
    if (district) params.set('district', district);
    if (crime_type) params.set('crime_type', crime_type);
    if (limit) params.set('limit', limit);
    const qs = params.toString();
    return request(`/crimes${qs ? `?${qs}` : ''}`);
  },

  predictRisk: (payload) =>
    request('/predict-risk', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  findSimilarCases: (payload) =>
    request('/similar-cases', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  nlpQuery: (query) =>
    request('/nlp-query', {
      method: 'POST',
      body: JSON.stringify({ query }),
    }),
};
