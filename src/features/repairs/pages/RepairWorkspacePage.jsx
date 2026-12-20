import { repairStatuses } from "../repairOptions.js";
import useWorkspaceActions from "../hooks/useWorkspaceActions.js";
import accountKey from "../../auth/accountKey.js";
import ExitPresence from "../../../components/ExitPresence.jsx";
import PendingAction from "../../../components/PendingAction.jsx";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import useRepairWorkspace from "../hooks/useRepairWorkspace.js";
import FeedbackNotice from "../../../components/FeedbackNotice.jsx";

import {
  hasAccess,
  hasTechnicalRepairAccess,
  repairAccessRoles,
  canChangeRepairStatus,
  canTransitionRepairStatus,
} from "../../../config/accessControl.js";
import { useAuth } from "../../auth/context/AuthContext.jsx";

import {
  ArrowLeft, Bot, CircleCheck, ClipboardCheck, Clock, LayoutDashboard, Monitor,
  Package, ReceiptText, User, Wrench,
} from "../../../components/UiIcons.jsx";
import StatusBadge from "../../../components/StatusBadge.jsx";
import RepairOverview from "../components/RepairOverview.jsx";
import RepairFindings from "../components/RepairFindings.jsx";
import RepairPartsCosts from "../components/RepairPartsCosts.jsx";
import RepairPayments from "../components/RepairPayments.jsx";
import RepairStatusHistory from "../components/RepairStatusHistory.jsx";
import RepairAiTroubleshooting from "../components/RepairAiTroubleshooting.jsx";

const workspaceTabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  {
    id: "findings",
    label: "Findings",
    icon: ClipboardCheck,
    permission: "technicalFindings",
  },
  { id: "status-history", label: "Status History", icon: Clock },
  { id: "parts-costs", label: "Parts & Costs", icon: Package },
  { id: "payments", label: "Payments", icon: ReceiptText },
  {
    id: "ai",
    label: "AI Troubleshooting",
    icon: Bot,
    permission: "aiTroubleshooting",
  },
];

function RepairWorkspacePage() {
  const { repairId } = useParams();
  const { user } = useAuth();

  return <RepairWorkspace key={`${accountKey(user)}:${repairId}`} repairId={repairId} user={user} />;
}

function RepairWorkspace({ repairId, user }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const assistantRequested = searchParams.get("view") === "assistant";
  const canView = hasAccess(user?.roles, "repairs");
  const canAssign = hasAccess(user?.roles, "assignTechnician");

  const {
    record, setRecord, loading, loadError, setLoadError, loadErrorVersion,
    restricted, notFound, reload, findingsLoadError, retryFindings, retryingFindings,
    technicalDenied, setTechnicalDenied, loseTechnicalAccess,
  } = useRepairWorkspace(repairId, user, canView);
  const effectiveRoles = technicalDenied
    ? (user?.roles?.some((role) => ["ADMIN", "FRONT_DESK"].includes(role)) ? ["FRONT_DESK"] : [])
    : repairAccessRoles(user, record?.repair);
  const canFindings = !technicalDenied && hasTechnicalRepairAccess(user, record?.repair);

  const [activeTab, setActiveTab] = useState("overview");

  const [technicianAssignmentOpen, setTechnicianAssignmentOpen] =
    useState(false);
  const [technicianSelection, setTechnicianSelection] = useState("");
  const [aiStatusDraft, setAiStatusDraft] = useState("");
  const [aiFindingDraft, setAiFindingDraft] = useState("");
  const [aiPartDraft, setAiPartDraft] = useState("");

  const {
    assignment, status, finding, costs, payment, category, submitting, anySaving, anyBlocked,
    controlsDisabled, cannotChangeRepair, handleTechnicianAssignmentSave,
    handleStatusSubmit, handleFindingSubmit, handlePartSubmit, handleEstimateSubmit,
    handleAgreedPriceSubmit, handlePaymentSubmit, handleProblemCategorySubmit,
  } = useWorkspaceActions({
    repairId, record, setRecord, user, effectiveRoles, canView, canAssign, canFindings,
    loading: loading || retryingFindings, loadError, setLoadError, reload, setTechnicalDenied,
    setTechnicianAssignmentOpen, technicianSelection,
  });

  useEffect(() => {
    if (!canFindings) {
      if (["findings", "ai"].includes(activeTab)) setActiveTab("overview");
      setAiFindingDraft("");
      setAiPartDraft("");
      setAiStatusDraft("");
    }
  }, [canFindings, activeTab]);

  useEffect(() => {
    if (!assistantRequested || !canFindings || !hasAccess(effectiveRoles, "aiTroubleshooting")) return;
    setActiveTab("ai");
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.delete("view");
      return next;
    }, { replace: true });
  }, [assistantRequested, canFindings, effectiveRoles, setSearchParams]);

  const visibleTabs = workspaceTabs.filter(
    (tab) => !tab.permission || hasAccess(effectiveRoles, tab.permission),
  );

  const aiAllowedStatuses = repairStatuses.map(({ value }) => value).filter(
    (status) =>
      Boolean(record?.repair?.status) &&
      canTransitionRepairStatus(record.repair.status, status) &&
      canChangeRepairStatus(effectiveRoles, status),
  );

  function staffName(staffId) {
    if (staffId == null) return "Unassigned";

    const repair = record?.repair;

    if (staffId === repair?.createdById && repair.createdByName) {
      return repair.createdByName;
    }

    if (
      staffId === repair?.assignedTechnicianId &&
      repair.assignedTechnicianName
    ) {
      return repair.assignedTechnicianName;
    }

    const historyEntry = record?.history.find(
      (entry) => entry.changedById === staffId && entry.changedByName,
    );

    if (historyEntry) return historyEntry.changedByName;

    return (
      record?.technicians.find((staff) => staff.id === staffId)?.name ??
      `Staff #${staffId}`
    );
  }

  function handleTechnicianAssignmentToggle() {
    if (!canAssign || cannotChangeRepair()) return;

    setTechnicianSelection(
      record.repair.assignedTechnicianId == null
        ? ""
        : String(record.repair.assignedTechnicianId),
    );

    assignment.clear();
    setTechnicianAssignmentOpen((open) => !open);
  }

  if (!canView) {
    return (
      <section className="page-content">
        <h2>Access denied</h2>
        <p>You do not have permission to view repairs.</p>
      </section>
    );
  }

  const repair = record?.repair;
  const customer = record?.customer;
  const device = record?.device;

  const canManageTechnician =
    canAssign && repair && !["COMPLETED", "CANCELLED"].includes(repair.status);

  const assignmentUnchanged =
    technicianSelection ===
    (repair?.assignedTechnicianId == null
      ? ""
      : String(repair.assignedTechnicianId));

  return (
    <div className="repair-workspace">
      <section className="page-header repair-workspace-title">
        <Link viewTransition to="/repairs" className="workspace-back-link">
          <ArrowLeft size={16} /> Repairs
        </Link>
        <h2>{repair?.repairReference ?? "Repair Workspace"}</h2>
      </section>

      {(loadError || notFound || (!record && loading)) && (
        <section className="page-content">
          {loadError && (
            <FeedbackNotice
              title={restricted ? "Access restricted" : "Unable to load repair workspace"}
              className="customer-form-error"
              role="alert"
              resetKey={[loadError, loadErrorVersion]}
              actions={
                <button
                  className="secondary-repair-button"
                  type="button"
                  onClick={() => {
                    if (loading || submitting.current) return;
                    reload();
                  }}
                  disabled={loading || anySaving}
                >
                  Try Again
                </button>
              }
            >
              <p>{loadError}</p>

              {record && (
                <p>
                  Previously loaded information is shown and may be out of
                  date.
                </p>
              )}
            </FeedbackNotice>
          )}

          {!record && loading && (
            <div role="status" aria-label="Loading repair workspace">
              <div className="customer-info-grid" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index}>
                    <span className="customer-skeleton-line" />
                    <span className="customer-skeleton-line" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {notFound && !loading && (
            <div className="workspace-empty-state">
              <strong>{restricted ? "Access restricted" : "Repair unavailable"}</strong>
              <p>This repair is unavailable or you do not have access.</p>
              <Link viewTransition to="/repairs">Back to repairs</Link>
            </div>
          )}
        </section>
      )}

      {record && (
        <>
          <section className="repair-workspace-header">
            <div>
              <span className="workspace-label"><User size={16} /> Customer</span>
              <strong>{customer.name}</strong>
            </div>

            <div>
              <span className="workspace-label"><Monitor size={16} /> Device</span>
              <strong>
                {device.brand} {device.model}
              </strong>
            </div>

            <div>
              <span className="workspace-label"><Wrench size={16} /> Technician</span>
              <strong>{staffName(repair.assignedTechnicianId)}</strong>

              {canManageTechnician && (
                <button
                  className="workspace-inline-action"
                  type="button"
                  onClick={handleTechnicianAssignmentToggle}
                  disabled={controlsDisabled}
                  aria-expanded={technicianAssignmentOpen}
                >
                  {repair.assignedTechnicianId != null
                    ? "Change Technician"
                    : "Assign Technician"}
                </button>
              )}
            </div>

            <div>
              <span className="workspace-label"><CircleCheck size={16} /> Status</span>
              <StatusBadge status={repair.status} />
            </div>
          </section>

          {assignment.blocked && assignment.error && !technicianAssignmentOpen && (
            <FeedbackNotice
              title="Check technician assignment"
              className="customer-form-error"
              role="alert"
              resetKey={assignment.feedbackVersion}
            >
              {assignment.error}
            </FeedbackNotice>
          )}

          <ExitPresence open={technicianAssignmentOpen} enabled={canManageTechnician} inline>
            <section className="page-content technician-assignment-panel">
              <div className="workspace-section-header">
                <div>
                  <h3>
                    {repair.assignedTechnicianId != null
                      ? "Reassign Technician"
                      : "Assign Technician"}
                  </h3>

                  <p className="workspace-section-description">
                    Assign this repair to an active technician.
                  </p>
                </div>
              </div>

              {assignment.error && (
                <FeedbackNotice
                  title="Unable to assign technician"
                  className="customer-form-error"
                  role="alert"
                  style={{ marginBottom: "16px" }}
                  resetKey={assignment.feedbackVersion}
                >
                  {assignment.error}
                </FeedbackNotice>
              )}

              <form
                className="technician-assignment-form interaction-enter"
                onSubmit={handleTechnicianAssignmentSave}
                aria-busy={assignment.saving}
              >
                <div className="repair-form-group">
                  <label htmlFor="workspace-technician">
                    Assigned Technician
                  </label>

                  <select
                    id="workspace-technician"
                    value={technicianSelection}
                    onChange={(event) => {
                      setTechnicianSelection(event.target.value);
                      assignment.clear();
                    }}
                    disabled={controlsDisabled}
                  >
                    <option value="">Unassigned</option>

                    {repair.assignedTechnicianId != null &&
                      !record.technicians.some(
                        (technician) =>
                          technician.id === repair.assignedTechnicianId,
                      ) && (
                        <option value={repair.assignedTechnicianId} disabled>
                          {staffName(repair.assignedTechnicianId)}
                          {" — unavailable"}
                        </option>
                      )}

                    {record.technicians.map((technician) => (
                      <option key={technician.id} value={technician.id}>
                        {technician.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="finding-form-actions">
                  <button
                    className="cancel-repair-button"
                    type="button"
                    disabled={anySaving}
                    onClick={() => {
                      if (!submitting.current) {
                        setTechnicianAssignmentOpen(false);
                      }
                    }}
                  >
                    {anyBlocked ? "Close" : "Cancel"}
                  </button>

                  <button
                    className="create-repair-button"
                    type="submit"
                    disabled={controlsDisabled || assignmentUnchanged}
                  >
                    <PendingAction pending={assignment.saving} label="Save Assignment" pendingLabel="Saving assignment" />
                  </button>
                </div>
              </form>
            </section>
          </ExitPresence>

          {assistantRequested && !canFindings && (
            <p className="workspace-section-description" role="status">
              AI Troubleshooting is available only with technical access to this repair.
            </p>
          )}

          <nav
            className="pill-tab-list repair-workspace-tabs"
            aria-label="Repair workspace sections"
          >
            {visibleTabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className="pill-tab"
                type="button"
                aria-pressed={activeTab === id}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="workspace-panels">
            <div className="workspace-tab-content" hidden={activeTab !== "overview"} inert={activeTab !== "overview"}>
              <RepairOverview
                feedbackVersion={category.feedbackVersion}
                repair={repair}
                customer={record.customer}
                coordinationRoles={user?.roles ?? []}
                estimatedCost={repair.estimatedCost}
                agreedPrice={repair.agreedPrice}
                staffName={staffName}
                currentRoles={effectiveRoles}
                onUpdateProblemCategory={handleProblemCategorySubmit}
                categorySaving={category.saving}
                disabled={controlsDisabled}
                categoryBlocked={category.blocked}
                categoryError={category.error}
              />
            </div>

            {findingsLoadError && (
              <FeedbackNotice title={technicalDenied ? "Access restricted" : "Unable to load findings"}
                actions={!technicalDenied ? <button type="button" className="secondary-repair-button" disabled={controlsDisabled} onClick={retryFindings}>Retry findings</button> : undefined}>
                {findingsLoadError}
              </FeedbackNotice>
            )}
            {canFindings && (
              <div className="workspace-tab-content" hidden={activeTab !== "findings"} inert={activeTab !== "findings"}>
                <RepairFindings
                  feedbackVersion={finding.feedbackVersion}
                  repairId={repairId}
                  findings={record.findings}
                  currentStatus={repair.status}
                  canAdd={canFindings}
                  onSubmitFinding={handleFindingSubmit}
                  saving={finding.saving}
                  disabled={controlsDisabled}
                  blocked={finding.blocked}
                  error={finding.error}
                  aiDraft={aiFindingDraft}
                  onDraftUsed={() => setAiFindingDraft("")}
                />
              </div>
            )}

            <div className="workspace-tab-content" hidden={activeTab !== "status-history"} inert={activeTab !== "status-history"}>
              <RepairStatusHistory
                feedbackVersion={status.feedbackVersion}
                repairId={repairId}
                history={record.history}
                staffName={staffName}
                currentRoles={effectiveRoles}
                currentStatus={repair.status}
                onSubmitStatus={handleStatusSubmit}
                saving={status.saving}
                disabled={controlsDisabled}
                blocked={status.blocked}
                error={status.error}
                suggestedStatus={aiStatusDraft}
                onSuggestionHandled={() => setAiStatusDraft("")}
              />
            </div>

            <div className="workspace-tab-content" hidden={activeTab !== "parts-costs"} inert={activeTab !== "parts-costs"}>
              <RepairPartsCosts
                feedbackVersion={costs.feedbackVersion}
                repairId={repairId}
                currentRoles={effectiveRoles}
                currentStatus={repair.status}
                parts={record.parts}
                estimatedCost={repair.estimatedCost}
                agreedPrice={repair.agreedPrice}
                onCreatePart={handlePartSubmit}
                onUpdateEstimate={handleEstimateSubmit}
                onUpdateAgreedPrice={handleAgreedPriceSubmit}
                saving={costs.saving}
                disabled={controlsDisabled}
                blocked={costs.blocked}
                error={costs.error}
                suggestedPart={aiPartDraft}
                onSuggestionHandled={() => setAiPartDraft("")}
              />
            </div>

            <div className="workspace-tab-content" hidden={activeTab !== "payments"} inert={activeTab !== "payments"}>
              <RepairPayments
                feedbackVersion={payment.feedbackVersion}
                repairId={repairId}
                currentRoles={effectiveRoles}
                currentStatus={repair.status}
                repairTotal={repair.agreedPrice}
                payments={record.payments}
                onCreatePayment={handlePaymentSubmit}
                saving={payment.saving}
                disabled={controlsDisabled}
                blocked={payment.blocked}
                error={payment.error}
              />
            </div>

            {canFindings && (
              <div className="workspace-tab-content" hidden={activeTab !== "ai"} inert={activeTab !== "ai"}>
                <RepairAiTroubleshooting
                  onAccessLost={loseTechnicalAccess}
                  repair={repair}
                  controlsDisabled={controlsDisabled}
                  allowedStatuses={aiAllowedStatuses}
                  onUseAsFinding={(text) => {
                    if (
                      !canFindings ||
                      controlsDisabled ||
                      cannotChangeRepair() ||
                      typeof text !== "string" ||
                      !text.trim()
                    ) {
                      return;
                    }

                    finding.clear();
                    setAiFindingDraft(text.trim());
                    setActiveTab("findings");
                  }}
                  onSuggestPart={(partName) => {
                    if (
                      !hasAccess(effectiveRoles, "editPartsCosts") ||
                      controlsDisabled ||
                      cannotChangeRepair() ||
                      typeof partName !== "string" ||
                      !partName.trim()
                    ) {
                      return;
                    }

                    costs.clear();
                    setAiPartDraft(partName.trim());
                    setActiveTab("parts-costs");
                  }}
                  onSuggestStatus={(suggested) => {
                    if (
                      controlsDisabled ||
                      cannotChangeRepair() ||
                      !aiAllowedStatuses.includes(suggested)
                    ) {
                      return;
                    }

                    status.clear();
                    setAiStatusDraft(suggested);
                    setActiveTab("status-history");
                  }}
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default RepairWorkspacePage;
