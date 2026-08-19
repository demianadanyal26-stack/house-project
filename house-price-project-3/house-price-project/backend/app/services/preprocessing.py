import pandas as pd

from app.schemas.prediction import PredictionRequest

# Must match the exact column order used when the model was trained in the notebook.
NUMERIC_FEATURES = ["area", "bedrooms", "bathrooms", "stories", "parking"]
CATEGORICAL_FEATURES = [
    "mainroad",
    "guestroom",
    "basement",
    "hotwaterheating",
    "airconditioning",
    "prefarea",
    "furnishingstatus",
]
FEATURE_COLUMNS = NUMERIC_FEATURES + CATEGORICAL_FEATURES


def request_to_dataframe(payload: PredictionRequest) -> pd.DataFrame:
    """Build a single-row DataFrame with exactly the columns the pipeline expects.

    The exported model is a full scikit-learn Pipeline (ColumnTransformer + regressor),
    so no manual scaling/encoding is needed here — the pipeline does it.
    """
    row = {
        "area": payload.area,
        "bedrooms": payload.bedrooms,
        "bathrooms": payload.bathrooms,
        "stories": payload.stories,
        "parking": payload.parking,
        "mainroad": payload.mainroad,
        "guestroom": payload.guestroom,
        "basement": payload.basement,
        "hotwaterheating": payload.hotwaterheating,
        "airconditioning": payload.airconditioning,
        "prefarea": payload.prefarea,
        "furnishingstatus": payload.furnishingstatus,
    }
    return pd.DataFrame([row], columns=FEATURE_COLUMNS)
