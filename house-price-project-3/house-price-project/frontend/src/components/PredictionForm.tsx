import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { predictPrice, PredictionApiError } from "../api/predictionClient";
import type { PredictionRequest } from "../types/prediction";

const YES_NO_FIELDS: Array<{
  name: keyof Pick<
    PredictionRequest,
    "mainroad" | "guestroom" | "basement" | "hotwaterheating" | "airconditioning" | "prefarea"
  >;
  label: string;
  hint: string;
}> = [
  { name: "mainroad", label: "Main road access", hint: "Fronts a main road" },
  { name: "guestroom", label: "Guest room", hint: "Has a separate guest room" },
  { name: "basement", label: "Basement", hint: "Has a basement level" },
  { name: "hotwaterheating", label: "Hot water heating", hint: "Dedicated water heating" },
  { name: "airconditioning", label: "Air conditioning", hint: "Central or unit A/C fitted" },
  { name: "prefarea", label: "Preferred area", hint: "In a sought-after locality" },
];

const initialForm: PredictionRequest = {
  area: 5000,
  bedrooms: 3,
  bathrooms: 2,
  stories: 2,
  parking: 1,
  mainroad: "yes",
  guestroom: "no",
  basement: "no",
  hotwaterheating: "no",
  airconditioning: "no",
  prefarea: "no",
  furnishingstatus: "semi-furnished",
};

export default function PredictionForm() {
  const [form, setForm] = useState<PredictionRequest>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof PredictionRequest, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function updateNumber(name: keyof PredictionRequest, value: string) {
    setForm((prev) => ({ ...prev, [name]: value === "" ? "" : Number(value) }) as PredictionRequest);
  }

  function updateSelect(name: keyof PredictionRequest, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }) as PredictionRequest);
  }

  function validate(): boolean {
    const next: Partial<Record<keyof PredictionRequest, string>> = {};

    if (!form.area || form.area <= 0) next.area = "Plot area must be greater than 0.";
    if (form.bedrooms === undefined || form.bedrooms < 0) next.bedrooms = "Enter the number of bedrooms.";
    if (form.bathrooms === undefined || form.bathrooms < 0) next.bathrooms = "Enter the number of bathrooms.";
    if (!form.stories || form.stories < 1) next.stories = "Enter at least 1 story.";
    if (form.parking === undefined || form.parking < 0) next.parking = "Enter the number of parking spots (0 is fine).";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    setLoading(true);
    try {
      const result = await predictPrice(form);
      navigate("/result", { state: { prediction: result, form } });
    } catch (err) {
      if (err instanceof PredictionApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError("Something went wrong while predicting the price.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="blueprint-form" onSubmit={handleSubmit} noValidate>
      <div className="field-grid">
        <label className="field">
          <span className="field-label">
            Plot area <span className="unit">sq ft</span>
          </span>
          <input
            type="number"
            min={1}
            value={form.area}
            onChange={(e) => updateNumber("area", e.target.value)}
            aria-invalid={Boolean(errors.area)}
          />
          {errors.area && <span className="field-error">{errors.area}</span>}
        </label>

        <label className="field">
          <span className="field-label">Bedrooms</span>
          <input
            type="number"
            min={0}
            value={form.bedrooms}
            onChange={(e) => updateNumber("bedrooms", e.target.value)}
            aria-invalid={Boolean(errors.bedrooms)}
          />
          {errors.bedrooms && <span className="field-error">{errors.bedrooms}</span>}
        </label>

        <label className="field">
          <span className="field-label">Bathrooms</span>
          <input
            type="number"
            min={0}
            value={form.bathrooms}
            onChange={(e) => updateNumber("bathrooms", e.target.value)}
            aria-invalid={Boolean(errors.bathrooms)}
          />
          {errors.bathrooms && <span className="field-error">{errors.bathrooms}</span>}
        </label>

        <label className="field">
          <span className="field-label">Stories</span>
          <input
            type="number"
            min={1}
            value={form.stories}
            onChange={(e) => updateNumber("stories", e.target.value)}
            aria-invalid={Boolean(errors.stories)}
          />
          {errors.stories && <span className="field-error">{errors.stories}</span>}
        </label>

        <label className="field">
          <span className="field-label">Parking spots</span>
          <input
            type="number"
            min={0}
            value={form.parking}
            onChange={(e) => updateNumber("parking", e.target.value)}
            aria-invalid={Boolean(errors.parking)}
          />
          {errors.parking && <span className="field-error">{errors.parking}</span>}
        </label>

        <label className="field">
          <span className="field-label">Furnishing</span>
          <select
            value={form.furnishingstatus}
            onChange={(e) => updateSelect("furnishingstatus", e.target.value)}
          >
            <option value="furnished">Furnished</option>
            <option value="semi-furnished">Semi-furnished</option>
            <option value="unfurnished">Unfurnished</option>
          </select>
        </label>
      </div>

      <div className="divider" role="separator">
        <span>Site features</span>
      </div>

      <div className="toggle-grid">
        {YES_NO_FIELDS.map(({ name, label, hint }) => (
          <label key={name} className="toggle-field">
            <input
              type="checkbox"
              checked={form[name] === "yes"}
              onChange={(e) => updateSelect(name, e.target.checked ? "yes" : "no")}
            />
            <span className="toggle-box" aria-hidden="true" />
            <span className="toggle-text">
              <span className="toggle-label">{label}</span>
              <span className="toggle-hint">{hint}</span>
            </span>
          </label>
        ))}
      </div>

      {submitError && (
        <p className="submit-error" role="alert">
          {submitError}
        </p>
      )}

      <button type="submit" className="submit-button" disabled={loading}>
        {loading ? "Appraising…" : "Estimate price"}
      </button>
    </form>
  );
}
