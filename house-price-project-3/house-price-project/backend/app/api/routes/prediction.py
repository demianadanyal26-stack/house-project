from fastapi import APIRouter, HTTPException

from app.schemas.prediction import HealthResponse, PredictionRequest, PredictionResponse
from app.services.inference import ModelNotLoadedError, model_service

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok")


@router.post("/predict", response_model=PredictionResponse)
def predict(payload: PredictionRequest) -> PredictionResponse:
    try:
        price = model_service.predict(payload)
    except ModelNotLoadedError as exc:
        raise HTTPException(status_code=503, detail="Model is not loaded yet") from exc
    return PredictionResponse(predicted_price=round(price, 2))
