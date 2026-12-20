import { serviceTypes } from "./repairOptions.js";
import { isValidProblemCategory } from "./problemCategories.js";
import { MONEY_PATTERN } from "./money.js";

export default function prepareRepair(values, {
  selectedCustomer, selectedDevice, technicians, techniciansLoading, technicianError,
}) {
  const data = {
    customerId: selectedCustomer?.id,
    deviceId: selectedDevice?.id,
    reportedProblem: values.reportedProblem.trim(),
    problemCategory: values.problemCategory,
    serviceType: values.serviceType,
    accessoriesReceived: values.accessoriesReceived.trim() || null,
    intakeNotes: values.intakeNotes.trim() || null,
    assignedTechnicianId: values.assignedTechnicianId
      ? Number(values.assignedTechnicianId)
      : null,
    estimatedCost: values.estimatedCost.trim() || null,
  };

  const errors = {};

  if (!selectedCustomer) {
    errors.customerId = "Choose a customer to continue.";
  }

  if (!selectedDevice) {
    errors.deviceId = "Select a device belonging to this customer.";
  }

  if (!isValidProblemCategory(data.problemCategory)) {
    errors.problemCategory = "Select a problem category.";
  }

  if (!data.reportedProblem) {
    errors.reportedProblem = "Reported problem is required.";
  } else if (data.reportedProblem.length > 5000) {
    errors.reportedProblem =
      "Reported problem must not exceed 5000 characters.";
  }

  if (!serviceTypes.some(([value]) => value === data.serviceType)) {
    errors.serviceType = "Select a supported service type.";
  }

  if ((data.accessoriesReceived?.length ?? 0) > 2000) {
    errors.accessoriesReceived =
      "Accessories received must not exceed 2000 characters.";
  }

  if ((data.intakeNotes?.length ?? 0) > 5000) {
    errors.intakeNotes = "Intake notes must not exceed 5000 characters.";
  }

  if (
    data.estimatedCost !== null &&
    !MONEY_PATTERN.test(data.estimatedCost)
  ) {
    errors.estimatedCost =
      "Enter a nonnegative amount with up to 10 whole digits and 2 decimal places.";
  }

  if (
    data.assignedTechnicianId !== null &&
    (techniciansLoading ||
      technicianError ||
      !technicians.some(
        (technician) => technician.id === data.assignedTechnicianId,
      ))
  ) {
    errors.assignedTechnicianId =
      "Reload technicians and select an available account, or choose Assign later.";
  }

  return { data, errors };
}
