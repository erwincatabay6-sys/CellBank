import accountKey from "../../auth/accountKey.js";
import buildRepairList from "../buildRepairList.js";
import { repairStatuses } from "../repairOptions.js";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "../../../components/UiIcons.jsx";
import { useNavigate, useSearchParams } from "react-router-dom";

import useFeedbackState from "../../../hooks/useFeedbackState.js";
import FeedbackNotice from "../../../components/FeedbackNotice.jsx";

import {
  getRepairs,
  getRepairTechnicians,
} from "../../../api/repairApi.js";
import { getCustomers } from "../../../api/customerApi.js";
import { hasAccess, hasRole } from "../../../config/accessControl.js";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import RepairTable from "../components/RepairTable.jsx";

function RepairListPage() {
  const { user } = useAuth();
  return <RepairList key={accountKey(user)} user={user} />;
}

function RepairList({ user }) {
  const [searchParams] = useSearchParams();
  const choosingAssistantRepair = searchParams.get("view") === "assistant" &&
    hasAccess(user?.roles, "aiTroubleshooting");
  const navigate = useNavigate();

  const canCreateRepair =
    hasRole(user?.roles, "ADMIN") ||
    hasRole(user?.roles, "FRONT_DESK");

  const [data, setData] = useState({
    repairs: [],
    customers: [],
    technicians: [],
  });

  const [restricted, setRestricted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError, loadErrorVersion] = useFeedbackState("");
  const [reloadVersion, setReloadVersion] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [technicianFilter, setTechnicianFilter] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadRecords() {
      setLoading(true);
      setLoadError("");
      setRestricted(false);

      try {
        const [repairs, customers, technicians] = await Promise.all([
          getRepairs({ signal: controller.signal }),
          getCustomers({ signal: controller.signal }),
          getRepairTechnicians({ signal: controller.signal }),
        ]);

        if (
          !Array.isArray(repairs) ||
          !Array.isArray(customers) ||
          !Array.isArray(technicians) ||
          customers.some((customer) => !Array.isArray(customer.devices))
        ) {
          throw new Error("The server returned invalid repair list data.");
        }

        if (active) {
          setData({ repairs, customers, technicians });
          setLoaded(true);
        }
      } catch (error) {
        if (active && error.code !== "CANCELLED") {
          if ([403, 404].includes(error.status)) {
            setRestricted(true);
            setData({ repairs: [], customers: [], technicians: [] });
            setLoaded(false);
          }
          setLoadError(
            [403, 404].includes(error.status)
              ? "You do not have permission to view these records."
              : error.message || "Unable to load repairs.",
          );
        }

        controller.abort();
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadRecords();

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadVersion]);

  const { repairs, technicianOptions } = useMemo(() => buildRepairList(data), [data]);
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredRepairs = repairs.filter((repair) => {
    const matchesSearch =
      !normalizedSearch || repair.searchText.includes(normalizedSearch);

    const matchesStatus =
      !statusFilter || repair.status === statusFilter;

    const matchesTechnician =
      !technicianFilter ||
      (technicianFilter === "UNASSIGNED"
        ? repair.technicianId == null
        : String(repair.technicianId) === technicianFilter);

    return matchesSearch && matchesStatus && matchesTechnician;
  });

  return (
    <div className="repair-list-page">
      <section className="page-header">
        <h2>Repairs</h2>
        {choosingAssistantRepair && (
          <p role="status">Open a repair you can troubleshoot, then select AI Troubleshooting.</p>
        )}
        <p>Manage and monitor Cellbank repair jobs.</p>
      </section>

      <section className="repair-toolbar">
        <div className="repair-search">
          <Search size={18} />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search repairs..."
            aria-label="Search repair records"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter by repair status"
        >
          <option value="">All Statuses</option>
          {repairStatuses.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={technicianFilter}
          onChange={(event) => setTechnicianFilter(event.target.value)}
          aria-label="Filter by technician"
        >
          <option value="">All Technicians</option>
          {technicianOptions.map((technician) => (
            <option key={technician.id} value={technician.id}>
              {technician.name}
            </option>
          ))}
          <option value="UNASSIGNED">Unassigned</option>
        </select>

        {canCreateRepair && (
          <button
            className="new-repair-button"
            type="button"
            onClick={() => navigate("/repairs/new", { viewTransition: true })}
          >
            <Plus size={18} />
            <span>New Repair</span>
          </button>
        )}
      </section>

      {loaded && (
        <div className="repair-result-count" role="status">
          Showing {filteredRepairs.length} of {repairs.length} repairs
        </div>
      )}

      <section className="page-content repair-list-panel" aria-busy={loading}>
        {loadError && (
          <FeedbackNotice
            title={restricted ? "Access restricted" : "Unable to load repairs"}
            className="customer-form-error"
            role="alert"
            resetKey={[loadError, loadErrorVersion]}
            actions={restricted ? <button type="button" onClick={() => navigate("/dashboard", { viewTransition: true })}>Back to dashboard</button> :
              <button
                className="secondary-repair-button"
                type="button"
                onClick={() => setReloadVersion((value) => value + 1)}
                disabled={loading}
              >
                Try Again
              </button>
            }
          >
            <p>{loadError}</p>

            {loaded && (
              <p>
                Previously loaded records are shown and may be out of date.
              </p>
            )}
          </FeedbackNotice>
        )}

        {!loaded && loading && (
          <div role="status" aria-label="Loading repairs">
            <div className="repair-table-wrapper" aria-hidden="true">
              <table className="repair-table">
                <thead>
                  <tr>
                    {[
                      "Reference",
                      "Customer",
                      "Device",
                      "Technician",
                      "Status",
                    ].map((label) => (
                      <th key={label}>{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 5 }, (_, row) => (
                    <tr key={row}>
                      {Array.from({ length: 5 }, (_, column) => (
                        <td key={column}>
                          <span className="customer-skeleton-line" />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {loaded && repairs.length === 0 && (
          <div className="workspace-empty-state">
            <strong>No repairs yet</strong>
            <p>Saved repair jobs will appear here.</p>
          </div>
        )}

        {loaded && repairs.length > 0 && (
          <RepairTable repairs={filteredRepairs} />
        )}
      </section>
    </div>
  );
}

export default RepairListPage;
