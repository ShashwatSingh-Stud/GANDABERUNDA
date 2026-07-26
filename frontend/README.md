# KSP Crime Intelligence — Frontend

React + Vite + Tailwind console for the Karnataka State Police Crime Intelligence FastAPI backend (Datathon 2026, Challenge 2).

## What's here

Four screens, each mapped to one backend endpoint:

| Screen | Endpoint used |
|---|---|
| Command Center (dashboard) | `GET /crimes` |
| Risk Predictor | `POST /predict-risk` |
| Crime DNA Matcher | `POST /similar-cases` |
| Natural Language Query | `POST /nlp-query` |

The top bar also pings `GET /health` every 15s to show live/offline status.

**Resilient by default:** if the backend isn't running or a request fails, each screen falls back to realistic sample data (see `src/data/demoData.js`) so the UI is always demoable — a small amber banner/error note explains when this happens. Once the real backend responds, live data takes over automatically.

## Run it

```bash
npm install
cp .env.example .env   # then set VITE_API_URL if not localhost:8000
npm run dev
```

Make sure the backend is running (`uvicorn backend.main:app --reload --port 8000`) and has CORS enabled for the frontend's origin (e.g. `http://localhost:5173` in dev), or every request will fail with a CORS error in the browser console even though `/health` may still succeed.

## Build for deployment

```bash
npm run build
```

Outputs static files to `dist/` — deploy to Vercel/Netlify/any static host. Set `VITE_API_URL` as an environment variable on the hosting platform to point at wherever the FastAPI backend ends up deployed (e.g. Render/Railway).

## Project structure

```
src/
  api/client.js        # fetch wrappers for all 5 backend endpoints
  api/useConnection.js # polls /health for the live/offline indicator
  data/demoData.js      # fallback sample data, matches real response shapes
  components/           # Sidebar, TopBar, RiskGauge, SignalBars (SHAP viz), shared UI atoms
  pages/                 # Dashboard, RiskPredictor, CrimeDNA, NLPQuery
```

## Design notes

Dark "command console" theme (deep ink background, amber accent for alerts/primary actions, teal for positive/match signals, red reserved for high risk). Case-file/dossier typographic details (monospace FIR IDs, stamped corner tags on match cards) tie the visual language to the police-records subject matter. Fully responsive down to mobile with a bottom tab bar.
