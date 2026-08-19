import PredictionForm from "../components/PredictionForm";

export default function HomePage() {
  return (
    <div className="sheet">
      <div className="sheet-inner">
        <header className="sheet-header">
          <p className="eyebrow">Property Appraisal · Estimate No. 001</p>
          <h1>House Price Predictor</h1>
          <p className="lede">
            Enter the specifications of a property below and the model will draft an
            estimated market price, trained on comparable listings.
          </p>
        </header>

        <PredictionForm />

        <footer className="sheet-footer">
          <span>Scale — not to scale</span>
          <span>Model: Gradient Boosting Regressor</span>
        </footer>
      </div>
    </div>
  );
}
