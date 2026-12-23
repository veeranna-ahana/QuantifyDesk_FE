import { useEffect, useMemo, useRef, useState } from "react";

import { timesheetReportService } from "../services/timesheetReport.service";
import { exportRowsAsCsv } from "../utils/exportCsv";
import { formatDateDDMMMYYYY } from "@/lib/date";

function toSubmittedRow(row) {
  return {
    employeeId: row.employee_id,
    employeeName: row.employee_name,
    fromDate: formatDateDDMMMYYYY(row.from_date),
    toDate: formatDateDDMMMYYYY(row.to_date),
    status: row.status,
  };
}

function isFullySubmitted(row) {
  return (
    String(row.status || "")
      .trim()
      .toLowerCase() === "all submitted"
  );
}

export function useSubmittedTimesheetReport(enabled = true) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const fetchedRef = useRef(false);
  const [employeeFilter, setEmployeeFilter] = useState("");
  const [draftEmployeeFilter, setDraftEmployeeFilter] = useState("");

  useEffect(() => {
    if (!enabled || fetchedRef.current) return;
    fetchedRef.current = true;

    let active = true;
    Promise.resolve()
      .then(() => {
        if (!active) return null;
        setLoading(true);
        return timesheetReportService.getMissingTimesheetWeeks();
      })
      .then((res) => {
        if (!active || !res) return;
        setError(null);
        setRows((res.missing ?? []).map(toSubmittedRow));
      })
      .catch((err) => {
        if (!active) return;
        setRows([]);
        fetchedRef.current = false;
        const timedOut = err.code === "ECONNABORTED" || !err.response;
        setError(
          err.response?.data?.message ||
            (timedOut
              ? "Timed out loading the timesheet submission report. Try again."
              : "Failed to load the timesheet submission report."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  const notSubmittedRows = useMemo(
    () => rows.filter((row) => !isFullySubmitted(row)),
    [rows],
  );

  const employees = useMemo(() => {
    const employeeMap = new Map();
    notSubmittedRows.forEach((row) => {
      if (row.employeeId) {
        employeeMap.set(row.employeeId, {
          value: row.employeeId,
          label: row.employeeName
            ? `${row.employeeName} (${row.employeeId})`
            : row.employeeId,
        });
      }
    });
    return [...employeeMap.values()].sort((a, b) =>
      a.label.localeCompare(b.label),
    );
  }, [notSubmittedRows]);

  const filteredRows = useMemo(
    () =>
      notSubmittedRows.filter(
        (row) => !employeeFilter || row.employeeId === employeeFilter,
      ),
    [notSubmittedRows, employeeFilter],
  );

  const applyFilter = (nextEmployeeId = draftEmployeeFilter) => {
    setDraftEmployeeFilter(nextEmployeeId);
    setEmployeeFilter(nextEmployeeId);
  };

  const clearFilter = () => {
    setDraftEmployeeFilter("");
    setEmployeeFilter("");
  };

  const exportReport = () => {
    exportRowsAsCsv({
      rows: filteredRows,
      header: [
        "Employee ID",
        "Employee Name",
        "From Date",
        "To Date",
        "Submission Status",
      ],
      toRow: (row) => [
        row.employeeId,
        row.employeeName,
        row.fromDate,
        row.toDate,
        row.status,
      ],
      filenamePrefix: "timesheet-submission-report",
      emptyMessage: "No timesheet submission records to export",
    });
  };

  return {
    rows: filteredRows,
    totalRecords: filteredRows.length,
    loading,
    error,
    employees,
    employeeFilter: draftEmployeeFilter,
    setEmployeeFilter: setDraftEmployeeFilter,
    applyFilter,
    clearFilter,
    exportReport,
  };
}
