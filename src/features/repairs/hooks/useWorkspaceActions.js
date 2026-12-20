import { useRef } from "react";
import useRepairAction from "./useRepairAction.js";
import { hasAccess } from "../../../config/accessControl.js";
import {
  getRepair,
  getRepairFindings,
  createRepairFinding,
  getRepairParts,
  createRepairPart,
  updateRepairEstimate,
  updateRepairAgreedPrice,
  getRepairPayments,
  createRepairPayment,
  getRepairStatusHistory,
  updateRepairAssignment,
  updateRepairStatus,
  updateRepairProblemCategory,
} from "../../../api/repairApi.js";

const costActions = {
  part: {
    permission: "editPartsCosts",
    request: createRepairPart,
    message: "Part recorded successfully.",
  },
  estimate: {
    permission: "editEstimatedCost",
    request: updateRepairEstimate,
    field: "estimatedCost",
    message: "Repair estimate updated successfully.",
  },
  agreement: {
    permission: "editAgreedPrice",
    request: updateRepairAgreedPrice,
    field: "agreedPrice",
    message: "Agreed repair price saved successfully.",
  },
};

export default function useWorkspaceActions({
  repairId, record, setRecord, user, effectiveRoles, canView, canAssign, canFindings,
  loading, loadError, setLoadError, reload, setTechnicalDenied,
  setTechnicianAssignmentOpen, technicianSelection,
}) {
  const submitting = useRef(false);
  const assignment = useRepairAction("assignment", submitting, reload);
  const status = useRepairAction("status", submitting, reload);
  const finding = useRepairAction("finding", submitting, reload);
  const costs = useRepairAction("costs", submitting, reload);
  const payment = useRepairAction("payment", submitting, reload);
  const category = useRepairAction("category", submitting, reload);

  const actions = [assignment, status, finding, costs, payment, category];
  const anySaving = actions.some((action) => action.saving);
  const anyBlocked = actions.some((action) => action.blocked);
  const controlsDisabled =
    loading || Boolean(loadError) || anySaving || anyBlocked;

  function cannotChangeRepair() {
    return (
      submitting.current ||
      controlsDisabled ||
      !record ||
      !canView ||
      ["COMPLETED", "CANCELLED"].includes(record.repair.status)
    );
  }

  function closeAssignment() {
    setTechnicianAssignmentOpen(false);
    assignment.clear();
  }

  function prependRecord(key, saved) {
    setRecord((current) => current && {
      ...current,
      [key]: [saved, ...current[key].filter((entry) => entry.id !== saved.id)],
    });
  }

  // A confirmed write must never be retried just because its following read failed.
  async function refreshList(key, fetchList, message) {
    try {
      const entries = await fetchList(repairId);
      if (!Array.isArray(entries)) throw new Error("Invalid repair list.");
      setRecord((current) => current && { ...current, [key]: entries });
    } catch (error) {
      if ([403, 404].includes(error.status)) reload();
      setLoadError(message);
    }
  }

  function handleTechnicianAssignmentSave(event) {
    event.preventDefault();

    if (!canAssign || cannotChangeRepair()) return;

    const selectedTechnician = record.technicians.find(
      (technician) => String(technician.id) === technicianSelection,
    );

    if (technicianSelection && !selectedTechnician) {
      assignment.setError("Select an available technician.");
      return;
    }

    const assignedTechnicianId = selectedTechnician?.id ?? null;

    if (assignedTechnicianId === record.repair.assignedTechnicianId) {
      return;
    }

    return assignment.run(async () => {
      const saved = await updateRepairAssignment(record.repair.id, {
        assignedTechnicianId,
        expectedUpdatedAt: record.repair.updatedAt,
      });

      if (
        !saved ||
        saved.id !== record.repair.id ||
        !saved.updatedAt ||
        saved.assignedTechnicianId !== assignedTechnicianId
      ) {
        assignment.block(
          "The save could not be confirmed. Reload the page and check the assignment before trying again.",
        );
        return false;
      }

      setTechnicianAssignmentOpen(false);
      assignment.succeed("Technician assignment saved.");
      setTechnicalDenied(false);
      reload();
      return true;
    });
  }

  function handleStatusSubmit(data) {
    if (cannotChangeRepair()) return false;

    return status.run(async () => {
      const saved = await updateRepairStatus(record.repair.id, {
        status: data.status,
        note: data.note,
        customerUpdate: data.customerUpdate,
        expectedUpdatedAt: record.repair.updatedAt,
      });

      if (
        saved?.id !== record.repair.id ||
        !saved.updatedAt ||
        saved.status !== data.status
      ) {
        status.block(
          "The status update could not be confirmed. Reload the page before making another change.",
        );
        return false;
      }

      setRecord((current) =>
        current ? { ...current, repair: saved } : current,
      );

      closeAssignment();
      status.succeed("Repair status updated successfully.");

      await refreshList("history", getRepairStatusHistory,
        "The repair status was saved, but its history could not be loaded. Use Try Again to load the latest records.",
      );
      return true;
    });
  }

  function handleFindingSubmit(data) {
    if (!canFindings || cannotChangeRepair()) return false;

    return finding.run(async () => {
      const saved = await createRepairFinding(record.repair.id, {
        finding: data.finding,
        diagnosis: data.diagnosis,
        actionTaken: data.actionTaken,
        expectedUpdatedAt: record.repair.updatedAt,
      });

      if (
        !saved?.id ||
        saved.repairJobId !== record.repair.id ||
        typeof saved.finding !== "string" ||
        !saved.finding.trim() ||
        !saved.recordedAt ||
        !saved.recordedById
      ) {
        finding.block(
          "The save could not be confirmed. Reload the page and check the findings before trying again.",
        );
        return false;
      }

      prependRecord("findings", saved);

      closeAssignment();
      finding.succeed("Finding recorded successfully.");

      await refreshList("findings", getRepairFindings,
        "The finding was saved, but the findings list could not be refreshed. Use Try Again to load the latest records.",
      );
      return true;
    });
  }

  function handleCostsSubmit(action, data) {
    const selectedAction = costActions[action];

    if (
      !selectedAction ||
      !hasAccess(effectiveRoles, selectedAction.permission) ||
      cannotChangeRepair()
    ) {
      return false;
    }

    return costs.run(async () => {
      const saved = await selectedAction.request(record.repair.id, {
        ...data,
        expectedUpdatedAt: record.repair.updatedAt,
      });

      if (action === "part") {
        if (
          !saved?.id ||
          saved.repairJobId !== record.repair.id ||
          saved.name !== data.partName ||
          saved.quantity !== data.quantity ||
          saved.unitCost == null ||
          Number(saved.unitCost) !== Number(data.unitCost) ||
          !saved.recordedAt ||
          !saved.recordedById
        ) {
          costs.block(
            "The part save could not be confirmed. Reload the page and check the parts list before trying again.",
          );
          return false;
        }

        prependRecord("parts", saved);
      } else {
        const field = selectedAction.field;

        if (
          saved?.id !== record.repair.id ||
          !saved.updatedAt ||
          saved[field] == null ||
          Number(saved[field]) !== Number(data[field])
        ) {
          costs.block(
            "The price update could not be confirmed. Reload the page and check the repair pricing before trying again.",
          );
          return false;
        }

        setRecord((current) =>
          current ? { ...current, repair: saved } : current,
        );
      }

      closeAssignment();
      costs.succeed(selectedAction.message);

      if (action === "part") {
        await refreshList("parts", getRepairParts,
          "The part was saved, but the parts list could not be refreshed. Use Try Again to load the latest records.",
        );
      }
      return true;
    });
  }

  function handlePartSubmit(data) {
    return handleCostsSubmit("part", data);
  }

  function handleEstimateSubmit(data) {
    return handleCostsSubmit("estimate", data);
  }

  function handleAgreedPriceSubmit(data) {
    return handleCostsSubmit("agreement", data);
  }

  function handlePaymentSubmit(data) {
    if (!hasAccess(user?.roles, "recordPayments") || cannotChangeRepair()) {
      return false;
    }

    return payment.run(async () => {
      const saved = await createRepairPayment(record.repair.id, {
        amount: data.amount,
        note: data.note,
        expectedUpdatedAt: record.repair.updatedAt,
      });

      if (
        !saved?.id ||
        saved.repairJobId !== record.repair.id ||
        saved.amount == null ||
        !Number.isFinite(Number(saved.amount)) ||
        Number(saved.amount) !== Number(data.amount) ||
        !saved.paidAt ||
        !saved.recordedById
      ) {
        payment.block(
          "The payment save could not be confirmed. Reload the page and check payment history before trying again.",
        );
        return false;
      }

      prependRecord("payments", saved);

      closeAssignment();
      payment.succeed("Payment recorded successfully.");

      try {
        const [latestRepair, payments] = await Promise.all([
          getRepair(repairId),
          getRepairPayments(repairId),
        ]);

        if (
          latestRepair?.id !== record.repair.id ||
          !latestRepair.updatedAt ||
          !latestRepair.status ||
          !Array.isArray(payments) ||
          !payments.some((payment) => payment.id === saved.id)
        ) {
          throw new Error(
            "The server returned incomplete payment or repair data.",
          );
        }

        setRecord((current) =>
          current
            ? {
                ...current,
                repair: latestRepair,
                payments,
              }
            : current,
        );
      } catch (error) {
        if ([403, 404].includes(error.status)) {
          reload();
        }
        setLoadError(
          "The payment was saved, but the latest repair and payment records could not be loaded. Use Try Again before making another change.",
        );
      }

      return true;
    });
  }

  function handleProblemCategorySubmit(data) {
    if (!canFindings || cannotChangeRepair()) {
      return false;
    }

    return category.run(async () => {
      const saved = await updateRepairProblemCategory(record.repair.id, {
        problemCategory: data.problemCategory,
        expectedUpdatedAt: record.repair.updatedAt,
      });

      if (
        saved?.id !== record.repair.id ||
        !saved.updatedAt ||
        saved.problemCategory !== data.problemCategory
      ) {
        category.block(
          "The category update could not be confirmed. Reload the page and check the category before trying again.",
        );
        return false;
      }

      setRecord((current) =>
        current ? { ...current, repair: saved } : current,
      );

      closeAssignment();
      category.succeed("Problem category updated successfully.");

      return true;
    });
  }

  return {
    assignment, status, finding, costs, payment, category, submitting, anySaving, anyBlocked,
    controlsDisabled, cannotChangeRepair, handleTechnicianAssignmentSave,
    handleStatusSubmit, handleFindingSubmit, handlePartSubmit, handleEstimateSubmit,
    handleAgreedPriceSubmit, handlePaymentSubmit, handleProblemCategorySubmit,
  };
}
