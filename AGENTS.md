# Project Guidelines

## Scope
- This repository is a React/Vite frontend plus a Flask backend for CSV-based AutoML. Run commands from this directory unless a section says otherwise.
- Prefer small, local changes. Keep frontend UI behavior, backend API response shapes, and model-training outputs aligned.
- For a file-by-file map of the repository, see [docs/FILE_GUIDE.md](docs/FILE_GUIDE.md).

## Architecture
- Frontend entrypoint: [frontend/src/main.jsx](frontend/src/main.jsx) wires `BrowserRouter`, Supabase auth, public pages, and the protected `/dashboard` route.
- Dashboard app: [frontend/src/App.jsx](frontend/src/App.jsx) owns the upload, target selection, detection, training, logs, theme, and chart state. Visualization panels live under [frontend/src/components](frontend/src/components).
- Auth: [frontend/src/context/AuthContext.jsx](frontend/src/context/AuthContext.jsx) wraps Supabase session helpers. [frontend/src/lib/supabase.js](frontend/src/lib/supabase.js) expects `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Backend entrypoint: [backend/app.py](backend/app.py) exposes `GET /`, `POST /columns`, `POST /detect`, `POST /upload`, and `POST /train` on port 5000.
- ML logic: [backend/dataset_analyzer.py](backend/dataset_analyzer.py) summarizes CSVs and detects classification vs regression; [backend/model_trainer.py](backend/model_trainer.py) cleans data, trains candidate models, ranks them, and returns leaderboard/best-model payloads.

## Build And Run
- Frontend setup: `cd frontend && npm install`.
- Frontend dev server: `cd frontend && npm run dev`.
- Frontend validation: `cd frontend && npm run lint` and `cd frontend && npm run build`.
- Backend setup: there is no `requirements.txt`; install inferred dependencies in a virtual environment, usually `pip install flask flask-cors pandas numpy scikit-learn requests`.
- Backend dev server: `python backend/app.py` starts Flask at `http://localhost:5000`. Avoid `flask --app backend.app run` unless you also handle the backend module import path.
- End-to-end local flow needs both servers: Vite on `http://localhost:5173` and Flask on `http://localhost:5000`.

## Frontend Conventions
- Use React function components and hooks; this app is plain JavaScript/JSX, not TypeScript.
- Keep route-level changes in [frontend/src/main.jsx](frontend/src/main.jsx) and page-level auth behavior aligned with [frontend/src/components/ProtectedRoute.jsx](frontend/src/components/ProtectedRoute.jsx).
- The dashboard currently hardcodes `API_BASE = 'http://localhost:5000'` in [frontend/src/App.jsx](frontend/src/App.jsx). If changing this, update all axios calls together.
- Styling is Tailwind plus CSS variables from [frontend/src/index.css](frontend/src/index.css). Reuse `--bg-*`, `--text-*`, `--border-primary`, and `--accent-*` instead of introducing unrelated palette systems.
- Existing UI text uses a technical/AutoML tone with log-style messages. Preserve that voice unless intentionally redesigning copy.

## Backend And ML Conventions
- CSV is the only supported upload type; [backend/utils.py](backend/utils.py) enforces `.csv` filenames and writes uploads under [backend/uploads](backend/uploads).
- Normalize column names consistently by stripping whitespace and quotes before lookup. Mismatched normalization between `/columns`, `/detect`, and `/train` causes target-column bugs.
- `detect_problem_type` treats object targets or targets with fewer than 20 unique values as classification; otherwise regression.
- [backend/model_trainer.py](backend/model_trainer.py) drops constant, date-like, high-cardinality, and null-heavy data during cleaning. Check `logs` in API responses when debugging surprising model results.
- Primary ranking metrics are weighted `f1_score` for classification and `r2_score` for regression. Keep frontend metric cards and backend payload fields synchronized.
- Predictions are capped before being returned to the frontend; avoid sending full datasets in API responses.

## Validation Notes
- There is no formal Python test runner configured. [verify.py](verify.py) and [reproduce_500.py](reproduce_500.py) are ad hoc helpers; inspect them before relying on them because response shapes may drift.
- For backend changes, run the Flask server and exercise `/columns`, `/detect`, and `/train` with one sample CSV.
- For frontend changes, run lint/build and, when UI behavior changes, verify the upload -> detect -> train flow against the local backend.

## Pitfalls
- `frontend/.env` may contain Supabase values and the current [frontend/.gitignore](frontend/.gitignore) does not ignore `.env`. Do not print secret values; prefer documenting required env keys with placeholders.
- [backend/app.py](backend/app.py) uses unqualified local imports such as `from dataset_analyzer import ...`; preserve a run mode that keeps [backend](backend) on `sys.path`.
- Do not assume generated files in [backend/uploads](backend/uploads) are stable source data. Treat them as local upload artifacts unless a task explicitly targets sample datasets.