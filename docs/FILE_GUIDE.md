# File Guide

This guide maps the important files in CortexML so contributors and coding agents can quickly find the right surface before making changes.

## Root Files

| File | Purpose |
| --- | --- |
| [AGENTS.md](../AGENTS.md) | Project-wide coding agent guidance, including architecture, commands, conventions, validation notes, and pitfalls. |
| [verify.py](../verify.py) | Ad hoc model-metric verification script for sample classification and regression CSVs; inspect before relying on it because response shapes may drift. |
| [reproduce_500.py](../reproduce_500.py) | Small helper that posts [sample.csv](../sample.csv) to the local Flask `/train` endpoint. Requires the backend server to be running. |
| [sample.csv](../sample.csv) | Local sample dataset used by helper scripts and quick classification-style checks. |
| [regression_sample.csv](../regression_sample.csv) | Local sample dataset for regression-style checks. |
| [result.json](../result.json) | Example captured backend result payload. |
| [result_class.json](../result_class.json) | Example captured classification result payload. |
| [result_v3.json](../result_v3.json) | Example captured result payload from a later backend response shape. |
| [.vscode/settings.json](../.vscode/settings.json) | Workspace-local editor settings. |

## Backend

| File | Purpose |
| --- | --- |
| [backend/app.py](../backend/app.py) | Flask API entrypoint. Defines `GET /`, `POST /upload`, `POST /columns`, `POST /detect`, and `POST /train` on port 5000. |
| [backend/dataset_analyzer.py](../backend/dataset_analyzer.py) | Loads CSV files, summarizes row/column/missing-value information, and detects classification vs regression targets. |
| [backend/model_trainer.py](../backend/model_trainer.py) | Core AutoML pipeline. Cleans tabular data, trains candidate classifiers/regressors, ranks models, and returns leaderboard, best-model, prediction, and diagnostic data. |
| [backend/utils.py](../backend/utils.py) | Upload helpers for CSV extension validation, secure filenames, and upload paths. |
| [backend/__init__.py](../backend/__init__.py) | Marks [backend](../backend) as a Python package for package-style imports and tooling. |
| [backend/uploads](../backend/uploads) | Local CSV upload directory. Treat files here as user/local artifacts unless a task explicitly targets a specific dataset. |

Do not document or depend on [backend/__pycache__](../backend/__pycache__) files; they are generated Python bytecode.

## Frontend Configuration

| File | Purpose |
| --- | --- |
| [frontend/package.json](../frontend/package.json) | Frontend metadata, npm scripts, runtime dependencies, and dev dependencies. Key scripts are `dev`, `build`, `lint`, and `preview`. |
| [frontend/package-lock.json](../frontend/package-lock.json) | Locked npm dependency graph for reproducible installs. |
| [frontend/vite.config.js](../frontend/vite.config.js) | Vite configuration using the React plugin. |
| [frontend/tailwind.config.js](../frontend/tailwind.config.js) | Tailwind content globs and theme extensions. |
| [frontend/postcss.config.cjs](../frontend/postcss.config.cjs) | PostCSS pipeline for Tailwind and Autoprefixer. |
| [frontend/eslint.config.js](../frontend/eslint.config.js) | ESLint flat config for JavaScript, JSX, React hooks, and Vite refresh rules. |
| [frontend/index.html](../frontend/index.html) | Browser HTML shell that mounts the React app into `#root`. |
| [frontend/.gitignore](../frontend/.gitignore) | Frontend ignore rules for logs, build outputs, dependencies, and editor files. |
| [frontend/.env](../frontend/.env) | Local Vite environment file for Supabase keys. Do not print real values in docs, logs, or chat. |
| [frontend/README.md](../frontend/README.md) | Default Vite/React README content. Use this only for generic frontend setup details. |

## Frontend App And Auth

| File | Purpose |
| --- | --- |
| [frontend/src/main.jsx](../frontend/src/main.jsx) | React entrypoint. Wraps the app with `AuthProvider`, configures `BrowserRouter`, public routes, and protected `/dashboard`. |
| [frontend/src/App.jsx](../frontend/src/App.jsx) | Dashboard application. Owns CSV upload, target selection, `/columns`, `/detect`, `/train` calls, logs, theme state, and result rendering. |
| [frontend/src/index.css](../frontend/src/index.css) | Global CSS, Tailwind imports, theme variables, animations, and reusable utility classes. |
| [frontend/src/App.css](../frontend/src/App.css) | Legacy/template app styles; check whether selectors are still used before extending. |
| [frontend/src/context/AuthContext.jsx](../frontend/src/context/AuthContext.jsx) | Supabase auth context with session loading, sign-in, sign-up, and sign-out helpers. |
| [frontend/src/lib/supabase.js](../frontend/src/lib/supabase.js) | Supabase client creation from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. |
| [frontend/src/pages/Landing.jsx](../frontend/src/pages/Landing.jsx) | Public landing page and navigation into login/signup flows. |
| [frontend/src/pages/Login.jsx](../frontend/src/pages/Login.jsx) | Login page that uses the auth context and redirects authenticated users. |
| [frontend/src/pages/Signup.jsx](../frontend/src/pages/Signup.jsx) | Signup page that creates Supabase users and routes users back toward login/dashboard flows. |

## Dashboard Components

| File | Purpose |
| --- | --- |
| [frontend/src/components/AIInsights.jsx](../frontend/src/components/AIInsights.jsx) | Presents generated or derived model insight text for trained results. |
| [frontend/src/components/Chart.jsx](../frontend/src/components/Chart.jsx) | Generic chart component used for reusable chart rendering. |
| [frontend/src/components/ChartPanel.jsx](../frontend/src/components/ChartPanel.jsx) | Container/panel component for chart sections. |
| [frontend/src/components/ConfusionMatrix.jsx](../frontend/src/components/ConfusionMatrix.jsx) | Displays classification confusion matrix data. |
| [frontend/src/components/Console.jsx](../frontend/src/components/Console.jsx) | Shows log lines and processing messages from UI/backend activity. |
| [frontend/src/components/CorrelationHeatmap.jsx](../frontend/src/components/CorrelationHeatmap.jsx) | Visualizes numeric feature correlations returned by the backend. |
| [frontend/src/components/DatasetCard.jsx](../frontend/src/components/DatasetCard.jsx) | Compact dataset summary card. |
| [frontend/src/components/DatasetPanel.jsx](../frontend/src/components/DatasetPanel.jsx) | Dataset metadata and summary panel. |
| [frontend/src/components/ErrorHistogram.jsx](../frontend/src/components/ErrorHistogram.jsx) | Regression-oriented prediction-error histogram. |
| [frontend/src/components/FeatureImportance.jsx](../frontend/src/components/FeatureImportance.jsx) | Displays feature importance or coefficient-style model explanations. |
| [frontend/src/components/Header.jsx](../frontend/src/components/Header.jsx) | Header/title UI component. |
| [frontend/src/components/Leaderboard.jsx](../frontend/src/components/Leaderboard.jsx) | Renders ranked model results from the backend leaderboard payload. |
| [frontend/src/components/LoadingOverlay.jsx](../frontend/src/components/LoadingOverlay.jsx) | Full-screen loading overlay shown during long-running processing states. |
| [frontend/src/components/Navbar.jsx](../frontend/src/components/Navbar.jsx) | Navigation component. |
| [frontend/src/components/PredictedVsActual.jsx](../frontend/src/components/PredictedVsActual.jsx) | Compares actual values against predicted values. |
| [frontend/src/components/PredictionScatter.jsx](../frontend/src/components/PredictionScatter.jsx) | Scatter-style prediction visualization. |
| [frontend/src/components/PredictionTable.jsx](../frontend/src/components/PredictionTable.jsx) | Tabular view of sampled predictions returned from the best model. |
| [frontend/src/components/PremiumLoader.jsx](../frontend/src/components/PremiumLoader.jsx) | Styled loader animation component. |
| [frontend/src/components/ProtectedRoute.jsx](../frontend/src/components/ProtectedRoute.jsx) | Auth guard for protected routes; redirects unauthenticated users to `/login`. |
| [frontend/src/components/RegressionEquation.jsx](../frontend/src/components/RegressionEquation.jsx) | Displays the regression equation returned by linear models when available. |
| [frontend/src/components/ResidualPlot.jsx](../frontend/src/components/ResidualPlot.jsx) | Regression residual visualization. |
| [frontend/src/components/Sidebar.jsx](../frontend/src/components/Sidebar.jsx) | Sidebar navigation or auxiliary dashboard layout component. |
| [frontend/src/components/TrainTestCards.jsx](../frontend/src/components/TrainTestCards.jsx) | Train/test metric comparison cards. |
| [frontend/src/components/UploadPanel.jsx](../frontend/src/components/UploadPanel.jsx) | CSV upload and target-selection UI. |

## Assets And Generated Data

| Path | Purpose |
| --- | --- |
| [frontend/src/assets/Upload.svg](../frontend/src/assets/Upload.svg) | Upload icon used by the frontend UI. |
| [frontend/src/assets/brain.svg](../frontend/src/assets/brain.svg) | AI/brain visual asset. |
| [frontend/src/assets/graph.svg](../frontend/src/assets/graph.svg) | Chart/graph visual asset. |
| [frontend/src/assets/moon.svg](../frontend/src/assets/moon.svg) | Dark-theme icon asset. |
| [frontend/src/assets/sun.svg](../frontend/src/assets/sun.svg) | Light-theme icon asset. |
| [frontend/public/vite.svg](../frontend/public/vite.svg) | Default Vite public asset. |
| [backend/uploads](../backend/uploads) | Uploaded CSV files used during local backend runs. Avoid treating these as canonical fixtures unless explicitly requested. |

## Quick Change Targets

| Task | Start Here |
| --- | --- |
| Change API behavior | [backend/app.py](../backend/app.py), then [backend/model_trainer.py](../backend/model_trainer.py) if training output changes. |
| Change training logic | [backend/model_trainer.py](../backend/model_trainer.py). |
| Change problem-type detection | [backend/dataset_analyzer.py](../backend/dataset_analyzer.py) and matching frontend detection display in [frontend/src/App.jsx](../frontend/src/App.jsx). |
| Change dashboard flow | [frontend/src/App.jsx](../frontend/src/App.jsx). |
| Change auth or protected routes | [frontend/src/main.jsx](../frontend/src/main.jsx), [frontend/src/context/AuthContext.jsx](../frontend/src/context/AuthContext.jsx), and [frontend/src/components/ProtectedRoute.jsx](../frontend/src/components/ProtectedRoute.jsx). |
| Change theme or global visual system | [frontend/src/index.css](../frontend/src/index.css) and [frontend/tailwind.config.js](../frontend/tailwind.config.js). |
| Add a new result visualization | Add or update a component in [frontend/src/components](../frontend/src/components), then wire it from [frontend/src/App.jsx](../frontend/src/App.jsx). |