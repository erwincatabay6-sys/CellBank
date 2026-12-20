import FieldFeedback from "../../../components/FieldFeedback.jsx";
import PendingAction from "../../../components/PendingAction.jsx";

export default function PriceForm({
  id, label, value, onChange, errorField, error, onSubmit, onCancel,
  submitLabel, pendingLabel, cancelLabel, saving, disabled,
}) {
  const invalid = errorField === id;
  return (
    <form className="price-agreement-form" noValidate onSubmit={onSubmit} aria-busy={saving}>
      <div className="repair-form-group">
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-feedback` : undefined}
          type="number"
          min="0"
          max="9999999999.99"
          step="0.01"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="0.00"
          disabled={disabled}
          required
        />
        <FieldFeedback id={id} field={errorField} message={error} />
      </div>
      <div className="finding-form-actions">
        <button className="cancel-repair-button" type="button" disabled={saving} onClick={onCancel}>
          {cancelLabel}
        </button>
        <button className="create-repair-button" type="submit" disabled={disabled}>
          <PendingAction pending={saving} label={submitLabel} pendingLabel={pendingLabel} />
        </button>
      </div>
    </form>
  );
}
