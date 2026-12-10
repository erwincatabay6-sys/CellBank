import { useEffect } from "react";

export default function FieldFeedback({ id, field, message }) {
  useEffect(() => {
    if (field === id && message) document.getElementById(id)?.focus();
  }, [id, field, message]);

  if (field !== id || !message) return null;
  return (
    <p id={`${id}-feedback`} className="feedback-field-error" role="alert">
      {message}
    </p>
  );
}
