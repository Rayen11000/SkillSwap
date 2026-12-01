import { useState } from "react";
import { Star } from "lucide-react";

// Pick a rating from 1 to 5. Built on radio inputs; hovering previews the rating.
const WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

function StarInput({ name, value, onChange, error }) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  return (
    <fieldset className="star-input" aria-invalid={error ? "true" : undefined}>
      <legend className="field__label">Rating</legend>
      <div className="star-input__row" onMouseLeave={() => setHovered(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="star-input__star" onMouseEnter={() => setHovered(n)}>
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
            />
            <Star aria-hidden="true" className={n <= shown ? "rating__star--on" : undefined} />
          </label>
        ))}
        <span className="star-input__word">{WORDS[shown]}</span>
      </div>
      {error && <p className="field__error">{error}</p>}
    </fieldset>
  );
}

export default StarInput;
