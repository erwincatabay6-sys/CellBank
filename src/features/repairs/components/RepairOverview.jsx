import ExitPresence from "../../../components/ExitPresence.jsx";
import { useEffect, useRef, useState } from "react";

import { Clock, CircleDollarSign, Mail } from "../../../components/UiIcons.jsx";
import FieldFeedback from "../../../components/FieldFeedback.jsx";
import useFeedbackState from "../../../hooks/useFeedbackState.js";
import FeedbackNotice from "../../../components/FeedbackNotice.jsx";

import { hasAccess } from "../../../config/accessControl.js";

import PendingAction from "../../../components/PendingAction.jsx";
import RepairTrackingCode from "./RepairTrackingCode.jsx";

import {
  problemCategoryOptions,
  getProblemCategoryLabel,
  isValidProblemCategory,
} from "../problemCategories.js";

const serviceLabels = {
  DIAGNOSTIC: "Diagnostic",
  HARDWARE_REPAIR: "Hardware Repair",
  SOFTWARE_REPAIR: "Software Repair",
  MAINTENANCE: "Maintenance / Cleaning",
  OTHER: "Other",
};

const moneyFormatter = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});

function formatMoney(value, fallback) {
  if (value == null) {
    return fallback;
  }

  const amount = Number(value);

  return Number.isFinite(amount)
    ? moneyFormatter.format(amount)
    : "Unavailable";
}

function formatTimestamp(value) {
  if (!value) {
    return "Not recorded";
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "Unavailable" : date.toLocaleString();
}

function RepairOverview({
  feedbackVersion,
  repair,
  customer,
  coordinationRoles = [],
  estimatedCost,
  agreedPrice,
  staffName = (staffId) =>
    staffId == null ? "Not recorded" : `Staff #${staffId}`,
  currentRoles = [],
  onUpdateProblemCategory,
  categorySaving = false,
  disabled = false,
  categoryBlocked = false,
  categoryError = "",
}) {
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [localError, setLocalError, localErrorVersion, , localErrorField] =
    useFeedbackState("");
  const [localBlocked, setLocalBlocked] = useState(false);

  const submittingRef = useRef(false);

  const closed = ["COMPLETED", "CANCELLED"].includes(repair.status);

  const canEditCategory =
    Boolean(repair.status) &&
    !closed &&
    hasAccess(currentRoles, "technicalFindings") &&
    typeof onUpdateProblemCategory === "function";

  const controlsDisabled =
    disabled || categorySaving || categoryBlocked || localBlocked;

  useEffect(() => {
    setCategoryFormOpen(false);
    setSelectedCategory("");
    setLocalError("");
    setLocalBlocked(false);
  }, [repair.id]);

  useEffect(() => {
    if (!canEditCategory) {
      setCategoryFormOpen(false);
      setSelectedCategory("");
      setLocalError("");
    }
  }, [canEditCategory]);

  function handleCategoryToggle() {
    if (!canEditCategory || controlsDisabled || submittingRef.current) {
      return;
    }

    setSelectedCategory(
      isValidProblemCategory(repair.problemCategory)
        ? repair.problemCategory
        : "",
    );
    setLocalError("");
    setCategoryFormOpen((open) => !open);
  }

  function handleCategoryCancel() {
    if (categorySaving || submittingRef.current) {
      return;
    }

    setCategoryFormOpen(false);
    setSelectedCategory("");
    setLocalError("");
  }

  async function handleCategorySubmit(event) {
    event.preventDefault();

    if (!canEditCategory || controlsDisabled || submittingRef.current) {
      return;
    }

    setLocalError("");

    if (!isValidProblemCategory(selectedCategory)) {
      setLocalError("Select a problem category.", {
        field: "overview-problem-category",
      });
      return;
    }

    if (selectedCategory === repair.problemCategory) {
      setCategoryFormOpen(false);
      return;
    }

    submittingRef.current = true;

    try {
      const saved = await onUpdateProblemCategory({
        problemCategory: selectedCategory,
      });

      if (saved === true) {
        setCategoryFormOpen(false);
        setSelectedCategory("");
        setLocalError("");
      }
    } catch {
      setLocalBlocked(true);
      setLocalError(
        "The category may have been saved. Reload the page and check it before trying again.",
      );
    } finally {
      submittingRef.current = false;
    }
  }

  const intakeFields = [
    ["Reported Problem", repair.reportedProblem || "Not recorded"],
    ["Service Type", serviceLabels[repair.serviceType] ?? (repair.serviceType || "Not recorded")],
    ["Accessories Received", repair.accessoriesReceived || "None recorded"],
    ["Intake Notes", repair.intakeNotes || "None recorded"],
  ];
  const pricingFields = [
    ["Estimated Cost", formatMoney(estimatedCost, "Not estimated")],
    ["Agreed Price", formatMoney(agreedPrice, "Not recorded")],
  ];
  const activityFields = [
    ["Created By", staffName(repair.createdById)],
    ["Created At", formatTimestamp(repair.createdAt)],
    ["Updated At", formatTimestamp(repair.updatedAt)],
  ];

  const displayedError = (!localErrorField && localError) || categoryError;

  return (
    <div className="repair-overview-layout">
      <div className="repair-overview-column">
        <OverviewCard title="Repair Overview">
          <OverviewFields fields={intakeFields} />
        </OverviewCard>

        <section className="page-content repair-overview repair-category-section">
          <div className="workspace-section-header repair-category-header">
            <div>
              <h3 className="repair-overview-title">Problem Category</h3>
              <strong className="repair-category-value">{getProblemCategoryLabel(repair.problemCategory)}</strong>
            </div>

            {canEditCategory && (
              <button
                className="secondary-repair-button"
                type="button"
                onClick={handleCategoryToggle}
                disabled={controlsDisabled}
                aria-expanded={categoryFormOpen}
              >
                {repair.problemCategory == null ? "Set Category" : "Update Category"}
              </button>
            )}
          </div>

          {displayedError && (
            <FeedbackNotice
              variant={categoryBlocked || localBlocked ? "warning" : "error"}
              title="Unable to update category"
              className="customer-form-error"
              role="alert"
              resetKey={[displayedError, feedbackVersion, localErrorVersion]}
            >
              {displayedError}
            </FeedbackNotice>
          )}

          <ExitPresence open={categoryFormOpen} enabled={canEditCategory} inline>
            <form
              className="repair-form"
              noValidate onSubmit={handleCategorySubmit}
              aria-busy={categorySaving}
            >
              <div className="repair-form-grid">
                <div className="repair-form-group">
                  <select
                    aria-invalid={
                      localErrorField === "overview-problem-category"
                    }
                    aria-describedby={
                      localErrorField === "overview-problem-category"
                        ? "overview-problem-category-feedback"
                        : undefined
                    }
                    id="overview-problem-category"
                    aria-label="Problem Category"
                    value={selectedCategory}
                    onChange={(event) => {
                      setSelectedCategory(event.target.value);
                      setLocalError("");
                    }}
                    disabled={controlsDisabled}
                    required
                  >
                    <option value="">Select problem category</option>

                    {problemCategoryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <FieldFeedback
                    id="overview-problem-category"
                    field={localErrorField}
                    message={localError}
                  />
                </div>
              </div>

              <div className="finding-form-actions">
                <button
                  className="cancel-repair-button"
                  type="button"
                  onClick={handleCategoryCancel}
                  disabled={categorySaving}
                >
                  Cancel
                </button>

                <button
                  className="create-repair-button"
                  type="submit"
                  disabled={
                    controlsDisabled ||
                    !isValidProblemCategory(selectedCategory) ||
                    selectedCategory === repair.problemCategory
                  }
                >
                  <PendingAction pending={categorySaving} label="Save Category" pendingLabel="Saving category" />
                </button>
              </div>
            </form>
          </ExitPresence>
        </section>
      </div>

      <div className="repair-overview-column">
        <OverviewCard title="Pricing" icon={CircleDollarSign}>
          <OverviewFields fields={pricingFields} />
        </OverviewCard>

        <OverviewCard title="Tracking Code" icon={Mail}>
          {repair.trackingCode?.trim() ? (
            <RepairTrackingCode
              key={`${repair.id}:${repair.trackingCode}`}
              code={repair.trackingCode}
              repairId={repair.id}
              customer={customer}
              canResend={coordinationRoles.some((role) => ["ADMIN", "FRONT_DESK"].includes(role))}
            />
          ) : <p>Not available</p>}
        </OverviewCard>

        <OverviewCard title="Repair Activity" icon={Clock}>
          <OverviewFields fields={activityFields} />
        </OverviewCard>
      </div>
    </div>
  );
}

function OverviewCard({ title, icon: Icon, children }) {
  return (
    <section className="page-content repair-overview">
      <h3 className="repair-overview-title">
        {Icon && <span className="workspace-icon-chip"><Icon size={18} /></span>}
        {title}
      </h3>
      {children}
    </section>
  );
}

function OverviewFields({ fields }) {
  return (
    <dl className="repair-overview-fields">
      {fields.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default RepairOverview;
