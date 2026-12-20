import { memo } from "react";
import { Bot, User, ClipboardPlus, ArrowRightCircle, PackageSearch } from "../../../components/UiIcons.jsx";

export function formatEnumLabel(value) {
  return (value || "")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export const TroubleshootingMessage = memo(function TroubleshootingMessage({
  message, interactionDisabled, allowedStatuses, onUseAsFinding, onSuggestStatus, onSuggestPart,
}) {
  const isStaff = message.senderType === "STAFF";
  const isAi = message.senderType === "AI";

  const canUseAsFinding =
    isAi && Boolean(message.suggestedDiagnosis?.trim());

  const parts = Array.isArray(message.recommendedParts)
    ? [...new Set(message.recommendedParts)]
    : [];

  const canReviewStatus = allowedStatuses.includes(
    message.suggestedStatus,
  );

  return (
    <div
      className={`ai-message ${
        isStaff ? "technician-message" : "assistant-message"
      }`}
    >
      <div className="ai-message-icon">
        {isStaff ? <User size={18} /> : <Bot size={18} />}
      </div>

      <div className="ai-message-content">
        <span>
          {isStaff ? message.senderName || "Staff" : "AI Assistant"}
        </span>

        {message.messageText && (
          <p style={{ whiteSpace: "pre-wrap" }}>
            {message.messageText}
          </p>
        )}

        {message.attachments?.length > 0 && (
          <div className="ai-message-attachments">
            {message.attachments.map((attachment) => (
              <img
                key={attachment.id}
                src={attachment.imageUrl}
                alt={attachment.originalFilename || "Repair attachment"}
                loading="lazy"
              />
            ))}
          </div>
        )}

        {isAi && message.suggestedDiagnosis && (
          <div className="ai-recommendation-block">
            <span>Possible Diagnosis</span>
            <strong>{message.suggestedDiagnosis}</strong>
          </div>
        )}

        {isAi && parts.length > 0 && (
          <div className="ai-recommendation-block">
            <span>Recommended Part</span>

            {parts.map((part) => (
              <strong key={part}>{part}</strong>
            ))}
          </div>
        )}

        {isAi && message.suggestedStatus && (
          <div className="ai-recommendation-block">
            <span>Suggested Status</span>
            <strong>{formatEnumLabel(message.suggestedStatus)}</strong>
          </div>
        )}

        {isAi &&
          (canUseAsFinding ||
            message.suggestedStatus ||
            parts.length > 0) && (
            <div className="ai-message-actions">
              {canUseAsFinding && (
                <button
                  className="ai-finding-button"
                  type="button"
                  disabled={
                    interactionDisabled ||
                    typeof onUseAsFinding !== "function"
                  }
                  onClick={() =>
                    onUseAsFinding(message.suggestedDiagnosis)
                  }
                >
                  <ClipboardPlus size={16} />
                  <span>Use as Finding</span>
                </button>
              )}

              {message.suggestedStatus && (
                <button
                  className="ai-status-button"
                  type="button"
                  disabled={
                    interactionDisabled ||
                    !canReviewStatus ||
                    typeof onSuggestStatus !== "function"
                  }
                  onClick={() =>
                    onSuggestStatus(message.suggestedStatus)
                  }
                >
                  <ArrowRightCircle size={16} />
                  <span>Review Suggested Status</span>
                </button>
              )}

              {parts.map((part) => (
                <button
                  key={part}
                  className="ai-part-button"
                  type="button"
                  disabled={
                    interactionDisabled ||
                    typeof onSuggestPart !== "function"
                  }
                  onClick={() => onSuggestPart(part)}
                >
                  <PackageSearch size={16} />
                  <span>Add Recommended Part</span>
                </button>
              ))}
            </div>
          )}
      </div>
    </div>
  );
});
