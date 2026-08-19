import joblib

from app.schemas.prediction import PredictionRequest
from app.services.preprocessing import request_to_dataframe


class ModelNotLoadedError(RuntimeError):
    pass


class ModelService:
    """Wraps the exported scikit-learn Pipeline. Load once, predict many times."""

    def __init__(self) -> None:
        self._model = None
        self._model_path: str | None = None

    def load(self, model_path: str) -> None:
        self._model = joblib.load(model_path)
        self._model_path = model_path

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    def predict(self, payload: PredictionRequest) -> float:
        if self._model is None:
            raise ModelNotLoadedError("Model has not been loaded yet")
        df = request_to_dataframe(payload)
        prediction = self._model.predict(df)
        return float(prediction[0])


# Module-level singleton reused across requests.
model_service = ModelService()
