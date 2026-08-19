from typing import Literal

from pydantic import BaseModel, Field

YesNo = Literal["yes", "no"]
FurnishingStatus = Literal["furnished", "semi-furnished", "unfurnished"]


class PredictionRequest(BaseModel):
    area: float = Field(..., gt=0, description="Plot area in square feet")
    bedrooms: int = Field(..., ge=0, le=20)
    bathrooms: int = Field(..., ge=0, le=20)
    stories: int = Field(..., ge=1, le=10)
    parking: int = Field(..., ge=0, le=10)
    mainroad: YesNo
    guestroom: YesNo
    basement: YesNo
    hotwaterheating: YesNo
    airconditioning: YesNo
    prefarea: YesNo
    furnishingstatus: FurnishingStatus

    model_config = {
        "json_schema_extra": {
            "example": {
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
                "furnishingstatus": "furnished",
            }
        }
    }


class PredictionResponse(BaseModel):
    predicted_price: float


class HealthResponse(BaseModel):
    status: str
