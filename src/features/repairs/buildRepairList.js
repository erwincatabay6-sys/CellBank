export default function buildRepairList(data) {
  const customersById = new Map(
    data.customers.map((customer) => [customer.id, customer]),
  );

  const devicesById = new Map(
    data.customers.flatMap((customer) =>
      customer.devices.map((device) => [device.id, device]),
    ),
  );

  const technicianNames = new Map(
    data.technicians.map((technician) => [
      technician.id,
      technician.name,
    ]),
  );

  for (const repair of data.repairs) {
    const technicianId = repair.assignedTechnicianId;

    if (technicianId != null && !technicianNames.has(technicianId)) {
      technicianNames.set(
        technicianId,
        repair.assignedTechnicianName?.trim() || `Staff #${technicianId}`,
      );
    }
  }

  const technicianOptions = Array.from(
    technicianNames,
    ([id, name]) => ({ id, name }),
  ).sort((a, b) => a.name.localeCompare(b.name));

  const repairs = data.repairs.map((repair) => {
    const customer = customersById.get(repair.customerId);
    const device = devicesById.get(repair.deviceId);

    const row = {
      ...repair,
      reference: repair.repairReference,
      customer: customer?.name ?? `Customer #${repair.customerId}`,
      device: device
        ? `${device.brand} ${device.model}`
        : `Device #${repair.deviceId}`,
      receiptDevice: device,
      technicianId: repair.assignedTechnicianId,
      technician:
        repair.assignedTechnicianId == null
          ? "Unassigned"
          : technicianNames.get(repair.assignedTechnicianId),
    };

    row.searchText = [
      row.reference,
      row.customer,
      row.device,
      row.technician,
      row.reportedProblem,
      row.status.replaceAll("_", " "),
    ]
      .join(" ")
      .toLowerCase();

    return row;
  });

  return { repairs, technicianOptions };
}
