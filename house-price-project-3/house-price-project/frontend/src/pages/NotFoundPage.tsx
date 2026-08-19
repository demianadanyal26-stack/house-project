import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="sheet">
      <div className="sheet-inner">
        <header className="sheet-header">
          <p className="eyebrow">Property Appraisal · Error</p>
          <h1>Page not found</h1>
          <p className="lede">There's nothing drawn up at this address.</p>
        </header>
        <Link to="/" className="submit-button link-button">
          Back to the estimator
        </Link>
      </div>
    </div>
  );
}
