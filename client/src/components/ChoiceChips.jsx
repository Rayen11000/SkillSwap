// Single-choice group styled as chips, built on real radio inputs (keyboard and screen reader friendly).
// options: [{ value, label }]
function ChoiceChips({ name, legend, options, value, onChange, variant = "teach", error, hideLegend = false }) {
  return (
    <fieldset className="choice" aria-invalid={error ? "true" : undefined}>
      <legend className={hideLegend ? "visually-hidden" : "field__label choice__legend"}>{legend}</legend>
      <div className="chips">
        {options.map((option) => (
          <label key={option.value} className={`chip chip--${variant} choice__chip`}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && <p className="field__error">{error}</p>}
    </fieldset>
  );
}

export default ChoiceChips;
