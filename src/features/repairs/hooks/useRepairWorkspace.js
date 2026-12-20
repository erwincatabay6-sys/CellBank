import { useEffect, useRef, useState } from "react";
import useFeedbackState from "../../../hooks/useFeedbackState.js";
import { hasTechnicalRepairAccess } from "../../../config/accessControl.js";
import { getCustomer } from "../../../api/customerApi.js";
import {
  getRepair, getRepairFindings, getRepairParts, getRepairPayments,
  getRepairStatusHistory, getRepairTechnicians,
} from "../../../api/repairApi.js";

export default function useRepairWorkspace(repairId, user, canView) {
  const [record, setRecord] = useState(null);
  const [findingsLoadError, setFindingsLoadError] = useState("");
  const [technicalDenied, setTechnicalDenied] = useState(false);
  const [restricted, setRestricted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError, loadErrorVersion] = useFeedbackState("");
  const [notFound, setNotFound] = useState(false);
  const [reloadVersion, setReloadVersion] = useState(0);
  const retryController = useRef(null);
  const [retryingFindings, setRetryingFindings] = useState(false);

  function reload() {
    setRecord(null);
    setReloadVersion((value) => value + 1);
  }

  function loseTechnicalAccess() {
    setTechnicalDenied(true);
    reload();
  }

  async function readFindings(signal) {
    try {
      const findings = await getRepairFindings(repairId, { signal });
      if (!Array.isArray(findings)) throw new Error("Invalid findings response.");
      return findings;
    } catch (error) {
      if (!signal.aborted) {
        if ([403, 404].includes(error.status)) {
          setFindingsLoadError("Access restricted");
          loseTechnicalAccess();
        } else {
          setFindingsLoadError("Findings could not be loaded. Reload this section to try again.");
        }
      }
      return null;
    }
  }

  // A transient findings error should not discard drafts or reload the other tabs.
  async function retryFindings() {
    if (technicalDenied || !hasTechnicalRepairAccess(user, record?.repair)) return;
    retryController.current?.abort();
    const controller = new AbortController();
    retryController.current = controller;
    setRetryingFindings(true);
    const findings = await readFindings(controller.signal);
    if (controller.signal.aborted) return;
    setRetryingFindings(false);
    if (findings) {
      setFindingsLoadError("");
      setRecord((current) => current && { ...current, findings });
    }
  }

  useEffect(() => {
    if (!canView) return;

    if (!/^[1-9]\d*$/.test(repairId ?? "")) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const options = { signal: controller.signal };

    async function loadWorkspace() {
      setRetryingFindings(false);
      setLoading(true);
      setLoadError("");
      setNotFound(false);
      setRestricted(false);
      setRecord(null);
      if (!technicalDenied) setFindingsLoadError("");

      try {
        const repair = await getRepair(repairId, options);

        if (
          !repair?.id ||
          !repair.customerId ||
          !repair.status ||
          !repair.updatedAt
        ) {
          throw new Error("The server returned invalid repair data.");
        }

        const [customer, history, technicians, findings, parts, payments] =
          await Promise.all([
            getCustomer(repair.customerId, options),
            getRepairStatusHistory(repairId, options),
            getRepairTechnicians(options),
            !technicalDenied && hasTechnicalRepairAccess(user, repair)
              ? readFindings(controller.signal)
              : [],
            getRepairParts(repairId, options),
            getRepairPayments(repairId, options),
          ]);

        if (
          !Array.isArray(customer?.devices) ||
          !Array.isArray(history) ||
          !Array.isArray(technicians) ||
          !Array.isArray(parts) ||
          !Array.isArray(payments)
        ) {
          throw new Error("The server returned invalid workspace data.");
        }

        const device = customer.devices.find(
          (item) => item.id === repair.deviceId,
        );

        if (!device) {
          throw new Error(
            "The repair's device could not be found under its customer.",
          );
        }

        if (!controller.signal.aborted) {
          setRecord({
            repair,
            customer,
            device,
            history,
            technicians,
            findings: findings ?? [],
            parts,
            payments,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted && error.code !== "CANCELLED") {
          if ([403, 404].includes(error.status)) {
            setRestricted(true);
            setRecord(null);
            setNotFound(true);
          } else {
            setLoadError(error.message || "Unable to load the repair workspace.");
          }
        }

        if (controller.signal.aborted) return;
        setLoading(false);
        controller.abort();
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadWorkspace();

    return () => {
      retryController.current?.abort();
      controller.abort();
    };
  }, [repairId, canView, reloadVersion, technicalDenied]);

  return {
    record, setRecord, loading, loadError, setLoadError, loadErrorVersion,
    restricted, notFound, reload, findingsLoadError, retryFindings, retryingFindings,
    technicalDenied, setTechnicalDenied, loseTechnicalAccess,
  };
}
