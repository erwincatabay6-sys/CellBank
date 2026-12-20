import { memo } from "react";
import { Search } from "../../../components/UiIcons.jsx";
import { repairStatuses } from "../../repairs/repairOptions.js";
import RepairReportTable from "./RepairReportTable.jsx";

export default memo(function RepairRecords({
  report, searchTerm, setSearchTerm, statusFilter, setStatusFilter,
  technicianFilter, setTechnicianFilter, onRepairClick,
}) {
  const { repairRecords: periodRepairs, technicianActivity } = report;
  const search = searchTerm.trim().toLowerCase();
  const filteredRepairs = periodRepairs.filter((repair) => {
    const matchesSearch = [
      repair.reference,
      repair.customer,
      repair.device,
    ].some((value) => (value ?? "").toLowerCase().includes(search));

    const matchesStatus =
      statusFilter === "ALL" || repair.status === statusFilter;

    const matchesTechnician =
      technicianFilter === "ALL" ||
      (technicianFilter === "UNASSIGNED"
        ? repair.technicianId == null
        : String(repair.technicianId) === technicianFilter);

    return matchesSearch && matchesStatus && matchesTechnician;
  });

  return (
    <section className="page-content">
      <div className="report-detail-heading">
        <div>
          <h3>Detailed Repair Records</h3>
          <p className="workspace-section-description">
            Search and filter the repair records included in the selected
            report period.
          </p>
        </div>
      </div>

      <div className="report-filters">
        <div className="report-search">
          <Search size={18} />

          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search reference, customer, or device..."
            aria-label="Search repair records"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter by repair status"
        >
          <option value="ALL">All Statuses</option>
          {repairStatuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>

        <select
          value={technicianFilter}
          onChange={(event) => setTechnicianFilter(event.target.value)}
          aria-label="Filter by technician"
        >
          <option value="ALL">All Technicians</option>
          <option value="UNASSIGNED">Unassigned</option>
          {technicianActivity.map((technician) => (
            <option key={technician.id} value={technician.id}>
              {technician.name}
            </option>
          ))}
        </select>
      </div>

      <div className="report-result-count">
        Showing <strong>{filteredRepairs.length}</strong> of{" "}
        <strong>{periodRepairs.length}</strong> repair records
      </div>

      {filteredRepairs.length > 0 ? (
        <RepairReportTable
          repairs={filteredRepairs}
          onRepairClick={onRepairClick}
        />
      ) : (
        <div className="workspace-empty-state">
          <strong>No repair records found</strong>
          <p>
            Try changing the report period, search, or record filters.
          </p>
        </div>
      )}
    </section>

  );
});
