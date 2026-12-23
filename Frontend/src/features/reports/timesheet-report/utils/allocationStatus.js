export function getAllocationStatus(row) {
  const allocatedValue = row.allocatedHours;
  if (
    allocatedValue == null ||
    String(allocatedValue).trim() === "" ||
    String(allocatedValue).trim() === "-"
  ) {
    return "missingAllocation";
  }

  const allocated = Number(allocatedValue);
  if (!Number.isFinite(allocated)) return "missingAllocation";

  const approved = Number(row.approvedHours);
  const pending = Number(row.pendingHours);
  const utilized =
    (Number.isFinite(approved) ? approved : 0) +
    (Number.isFinite(pending) ? pending : 0);

  if (allocated > utilized) return "underUtilized";
  if (allocated < utilized) return "overUtilized";
  return "withinAllocation";
}
