from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

VALID_PAYLOAD = {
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


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_predict_happy_path() -> None:
    response = client.post("/predict", json=VALID_PAYLOAD)
    assert response.status_code == 200
    body = response.json()
    assert "predicted_price" in body
    assert body["predicted_price"] > 0


def test_predict_invalid_input() -> None:
    bad_payload = dict(VALID_PAYLOAD)
    bad_payload["mainroad"] = "maybe"  # not a valid yes/no literal
    response = client.post("/predict", json=bad_payload)
    assert response.status_code == 422


def test_predict_negative_area_rejected() -> None:
    bad_payload = dict(VALID_PAYLOAD)
    bad_payload["area"] = -100
    response = client.post("/predict", json=bad_payload)
    assert response.status_code == 422
