# House Price Predictor

An end-to-end machine-learning web app: a Jupyter notebook cleans a housing dataset and
trains a regression model, a FastAPI backend serves it, and a React + TypeScript
frontend lets a user enter property details and see a predicted price.

## Overview

| Layer     | What it does                                                            |
| --------- | ------------------------------------------------------------------------ |
| Notebook  | Loads `Housing.csv`, explores it, engineers features, trains & compares 3 regression models, exports the winner as `house_price.pkl` |
| Backend   | FastAPI service that loads the pickled scikit-learn `Pipeline` once at startup and exposes `POST /predict` + `GET /health` |
| Frontend  | React + TypeScript (Vite) form that posts property details to the API and displays the predicted price |

## Architecture

```
┌─────────────────┐        POST /predict         ┌──────────────────────┐        model.predict()      ┌────────────────────┐
│  React Frontend  │ ───────────────────────────► │   FastAPI Backend    │ ───────────────────────────► │ house_price.pkl     │
│  (Vite, :5173)   │ ◄─────────────────────────── │      (:8000)         │ ◄─────────────────────────── │ (sklearn Pipeline)  │
└─────────────────┘        JSON response          └──────────────────────┘        predicted price       └────────────────────┘
                                                             ▲
                                                             │ trained & exported by
                                                             │
                                                   ┌──────────────────────┐
                                                   │  Jupyter Notebook    │
                                                   │  (notebooks/)        │
                                                   └──────────────────────┘
```

## Tech stack

- **Data / ML:** Python 3.11, pandas, scikit-learn, matplotlib, seaborn, joblib
- **Backend:** FastAPI, Pydantic v2, pydantic-settings, uvicorn, pytest
- **Frontend:** React 18, TypeScript, Vite, React Router

## Project structure

```
house-price-project/
├── notebooks/
│   ├── data/Housing.csv
│   └── house_price_model.ipynb
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app, CORS, model loaded at startup (lifespan)
│   │   ├── api/routes/prediction.py # GET /health, POST /predict
│   │   ├── core/config.py           # Settings from .env (pydantic-settings)
│   │   ├── schemas/prediction.py    # PredictionRequest / PredictionResponse
│   │   ├── services/
│   │   │   ├── preprocessing.py     # Turn a request into a one-row DataFrame
│   │   │   └── inference.py         # Load .pkl, run predict
│   │   └── utils/logging_config.py
│   ├── models/house_price.pkl       # ← exported by the notebook
│   ├── tests/test_prediction.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/predictionClient.ts  # fetch wrapper, base URL from VITE_API_BASE_URL
│   │   ├── components/PredictionForm.tsx
│   │   ├── pages/HomePage.tsx | ResultPage.tsx | NotFoundPage.tsx
│   │   ├── types/prediction.ts      # TS types mirroring the backend schema
│   │   └── App.tsx                  # routes: / , /result , * (404)
│   └── .env.example
└── README.md
```

## Dataset

**[Housing Price Prediction](https://www.kaggle.com/datasets/yasserh/housing-prices-dataset)**
— 545 property listings with `price`, `area`, `bedrooms`, `bathrooms`, `stories`,
`parking`, and a set of yes/no site features (`mainroad`, `guestroom`, `basement`,
`hotwaterheating`, `airconditioning`, `prefarea`) plus `furnishingstatus`. The CSV
(~30 KB) is small enough to commit directly at `notebooks/data/Housing.csv` — no
separate download step is required to run this project.

If you want to re-download it yourself:

```bash
pip install kaggle
# Get your API token: Kaggle → Settings → API → "Create New Token"
# Place kaggle.json in C:\Users\<you>\.kaggle\ (Windows) or ~/.kaggle/ (macOS/Linux)
kaggle datasets download -d yasserh/housing-prices-dataset -p notebooks/data --unzip
```

## Model

Three models were trained and compared on a held-out 20% test split (see the notebook
for full detail):

| Model                      | MAE         | RMSE        | R² (test) | R² (5-fold CV) |
| --------------------------- | ----------- | ----------- | --------- | --------------- |
| Linear Regression            | 970,043     | 1,324,507   | 0.653     | 0.632           |
| Random Forest Regressor      | 1,012,763   | 1,389,548   | 0.618     | 0.620           |
| **Gradient Boosting Regressor (winner)** | **969,688** | **1,302,053** | **0.665** | 0.610 |

`GradientBoostingRegressor` was selected: best test R² and lowest error, with a
cross-validated score close to its held-out score (no meaningful overfitting).
Preprocessing (`StandardScaler` for numeric columns, `OneHotEncoder` for categorical
columns) is bundled inside the exported `Pipeline`, so the backend never has to
duplicate encoding logic.

## Getting started

### Prerequisites

| Tool         | Minimum version |
| ------------ | ---------------- |
| Python       | 3.11              |
| Node.js + npm | 18                |
| Git          | any recent        |

### 1. Notebook (optional — the model is already exported)

```bash
cd notebooks
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install jupyter pandas numpy scikit-learn matplotlib seaborn joblib
jupyter notebook house_price_model.ipynb
# Kernel → Restart & Run All
# Copy the resulting house_price.pkl into backend/models/ if you retrain it
```

### 2. Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

uvicorn app.main:app --reload
# open http://localhost:8000/docs and try /predict from the Swagger UI
```

Run the tests:

```bash
pytest
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env

npm run dev
# open http://localhost:5173
```

With the backend running on `:8000` and the frontend on `:5173`, submit the form to see
a live prediction end to end.

## Environment variables

**`backend/.env`**

| Variable     | Default                    | Description                          |
| ------------ | --------------------------- | ------------------------------------- |
| `MODEL_PATH` | `models/house_price.pkl`   | Path to the exported pickle, relative to `backend/` |
| `LOG_LEVEL`  | `INFO`                     | Python logging level                  |

**`frontend/.env`**

| Variable              | Default                  | Description                  |
| --------------------- | ------------------------- | ----------------------------- |
| `VITE_API_BASE_URL`   | `http://localhost:8000`  | Base URL of the FastAPI backend |

## API reference

### `GET /health`

```bash
curl http://localhost:8000/health
```

```json
{ "status": "ok" }
```

### `POST /predict`

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "area": 7420,
    "bedrooms": 4,
    "bathrooms": 2,
    "stories": 3,
    "parking": 2,
    "mainroad": "yes",
    "guestroom": "no",
    "basement": "no",
    "hotwaterheating": "no",
    "airconditioning": "yes",
    "prefarea": "yes",
    "furnishingstatus": "furnished"
  }'
```

```json
{ "predicted_price": 8452193.11 }
```

Invalid input (e.g. a bad enum value, negative area) returns `422 Unprocessable Entity`
with Pydantic's validation detail.

## Screenshots

Run the app locally and visit `http://localhost:5173` — the home page is a form styled
like an architectural appraisal sheet, and submitting it takes you to `/result` with the
predicted price stamped on a result card. The notebook (`notebooks/house_price_model.ipynb`)
contains the EDA plots (price distribution, price vs. area, average price by bedroom
count, price by furnishing status) referenced in the metrics table above.

## Notes

- **Version pinning:** the pickle only loads reliably with the same scikit-learn version
  it was trained with. `backend/requirements.txt` pins `scikit-learn==1.8.0` to match
  the notebook — if you retrain with a different version, update both.
- Model loads once at FastAPI startup (`lifespan`), not on every request.
- CORS is restricted to `http://localhost:5173` in `backend/app/core/config.py`.
