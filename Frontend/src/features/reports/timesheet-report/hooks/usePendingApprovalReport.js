import { useMemo, useState } from "react";

import { exportRowsAsCsv } from "../utils/exportCsv";
import { getAllocationStatus } from "../utils/allocationStatus";

const EMPTY_FILTERS = {
  employeeId: "",
  categoryCode: "",
  projectName: "",
  utilizationStatus: "",
};

export function usePendingApprovalReport(sourceRows = []) {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);

  const pendingRows = useMemo(
    () => sourceRows.filter((row) => Number(row.pendingHours) > 0),
    [sourceRows],
  );

  const options = useMemo(() => {
    const employees = new Map();
    const projectNames = new Map();
    const categoryCodes = new Map();

    pendingRows.forEach((row) => {
      const employeeValue = row.memberId || row.memberName;
      if (employeeValue) {
        employees.set(employeeValue, {
          value: employeeValue,
          label: row.memberId
            ? `${row.memberName?.trim() || row.memberId} (${row.memberId})`
            : row.memberName?.trim(),
        });
      }
      if (row.projectName) {
        projectNames.set(row.projectName, {
          value: row.projectName,
          label: row.projectName,
        });
      }
      if (row.category) {
        categoryCodes.set(row.category, {
          value: row.category,
          label: row.category,
        });
      }
    });

    const sorted = (map) =>
      [...map.values()].sort((a, b) => a.label.localeCompare(b.label));

    return {
      employees: sorted(employees),
      projectNames: sorted(projectNames),
      categoryCodes: sorted(categoryCodes),
    };
  }, [pendingRows]);

  const filteredRows = useMemo(
    () =>
      pendingRows.filter(
        (row) =>
          (!filters.employeeId ||
            (row.memberId || row.memberName) === filters.employeeId) &&
          (!filters.categoryCode || row.category === filters.categoryCode) &&
          (!filters.projectName || row.projectName === filters.projectName) &&
          (!filters.utilizationStatus ||
            getAllocationStatus(row) === filters.utilizationStatus),
      ),
    [pendingRows, filters],
  );

  const applyFilters = (nextFilters = draftFilters) => {
    setDraftFilters(nextFilters);
    setFilters(nextFilters);
  };

  const clearFilters = () => {
    setDraftFilters(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
  };

  const exportReport = () => {
    exportRowsAsCsv({
      rows: filteredRows,
      header: [
        "Employee Name",
        "Project Category Code",
        "Project Name",
        "Allocated Hours",
        "Approved Utilized Hours",
        "Pending for Approval Hours",
        "Total Utilized Hours",
        "Team Lead",
      ],
      toRow: (row) => [
        row.memberName?.trim(),
        row.category,
        row.projectName,
        row.allocatedHours,
        row.approvedHours,
        row.pendingHours,
        row.totalUtilizedHours,
        row.teamLead,
      ],
      filenamePrefix: "pending-approval-report",
      emptyMessage: "No pending approval records to export",
    });
  };

  return {
    rows: filteredRows,
    totalRecords: filteredRows.length,
    options,
    draftFilters,
    setDraftFilters,
    applyFilters,
    clearFilters,
    exportReport,
  };
}
