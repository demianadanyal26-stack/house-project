import { Link, useLocation, Navigate } from "react-router-dom";
import type { PredictionRequest, PredictionResponse } from "../types/prediction";

interface ResultState {
  prediction: PredictionResponse;
  form: PredictionRequest;
}

function formatInr(amount: number): string {
  if (amount >= 1e7) return `₹ ${(amount / 1e7).toFixed(2)} Cr`;
  if (amount >= 1e5) return `₹ ${(amount / 1e5).toFixed(2)} Lac`;
  return `₹ ${amount.toLocaleString("en-IN")}`;
}

export default function ResultPage() {
  const location = useLocation();
  const state = location.state as ResultState | null;

  if (!state) {
    return <Navigate to="/" replace />;
  }

  const { prediction, form } = state;

  return (
    <div className="sheet">
      <div className="sheet-inner">
        <header className="sheet-header">
          <p className="eyebrow">Property Appraisal · Result</p>
          <h1>Estimated price</h1>
        </header>

        <div className="stamp-card">
          <span className="stamp-label">Predicted market value</span>
          <span className="stamp-value">{formatInr(prediction.predicted_price)}</span>
          <span className="stamp-raw">
            ₹ {Math.round(prediction.predicted_price).toLocaleString("en-IN")}
          </span>
        </div>

        <dl className="spec-list">
          <div>
            <dt>Area</dt>
            <dd>{form.area.toLocaleString()} sq ft</dd>
          </div>
          <div>
            <dt>Bedrooms</dt>
            <dd>{form.bedrooms}</dd>
          </div>
          <div>
            <dt>Bathrooms</dt>
            <dd>{form.bathrooms}</dd>
          </div>
          <div>
            <dt>Stories</dt>
            <dd>{form.stories}</dd>
          </div>
          <div>
            <dt>Parking</dt>
            <dd>{form.parking}</dd>
          </div>
          <div>
            <dt>Furnishing</dt>
            <dd>{form.furnishingstatus}</dd>
          </div>
        </dl>

        <Link to="/" className="submit-button link-button">
          Estimate another property
        </Link>
      </div>
    </div>
  );
}
