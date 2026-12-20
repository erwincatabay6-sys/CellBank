import { useState } from "react";
import useFeedbackState from "../../../hooks/useFeedbackState.js";
import { repairActionMessages } from "../repairActionMessages.js";

export default function useRepairAction(name, submitting, reload) {
  const messages = repairActionMessages[name];
  const [saving, setSaving] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [error, setError, errorVersion, inline] = useFeedbackState("");
  const [, succeed, successVersion] = useFeedbackState("", {
    toast: { variant: "success", title: messages.success },
  });

  function clear() {
    setError("");
    succeed("");
  }

  function block(message) {
    setBlocked(true);
    setError(message);
  }

  // All tabs edit the same version of a repair. Lock before the next render.
  async function run(save) {
    if (blocked || submitting.current) return false;
    submitting.current = true;
    setSaving(true);
    clear();
    try {
      return await save();
    } catch (failure) {
      const { status, errors, message } = failure;
      if (status === 403 || status === 404) reload();

      if (failure.outcomeUncertain || !status || status >= 500) {
        block(messages.uncertain);
      } else if ([401, 403, 404, 409].includes(status)) {
        block(messages[status] || message || messages.denied);
      } else {
        const fieldError = messages.fields.map((field) => errors?.[field]).find(Boolean);
        setError(fieldError || message || messages.fallback, {
          toast: Object.keys(errors || {}).length
            ? false
            : { variant: "error", title: messages.failure },
        });
      }
      return false;
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  return {
    saving, blocked, run, clear, block, setError, succeed,
    error: inline ? error : "",
    feedbackVersion: [errorVersion, successVersion],
  };
}
