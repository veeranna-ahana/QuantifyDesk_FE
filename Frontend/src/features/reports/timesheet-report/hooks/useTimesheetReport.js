import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { timesheetReportService } from "../services/timesheetReport.service";

const PAGE_SIZE = 10;

const EMPTY_FILTERS = {
  project: "",
  employee: "",
  category: "",
  startDate: "",
  endDate: "",
};

const EMPTY_API_FILTERS = {};

const dateOnly = (value) => (value ? String(value).slice(0, 10) : "");

// The HRMS data arrives with HTML entities ("Automation &amp; Application"); show them as text
function decodeEntities(value) {
  if (typeof value !== "string" || !value.includes("&")) return value;
  return new DOMParser().parseFromString(value, "text/html").documentElement
    .textContent;
}

// One API row = one employee within one project category (already grouped by the backend)
function toRecord(row) {
  const hoursSpent = Number(row.total_hours ?? row.hoursSpent) || 0;
  const approvalStatus = row.overall_status ?? row.approvalStatus;
  return {
    employeeId: row.employee_id ?? row.employeeId,
    employeeName: decodeEntities(row.employee_name ?? row.employeeName),
    designation: decodeEntities(row.designation),
    projectCode: row.project_code ?? row.projectCode,
    projectName: decodeEntities(row.project_name ?? row.projectName),
    customerName: decodeEntities(row.customer_name),
    categoryCode: row.projectcategory_code ?? row.categoryCode,
    category: decodeEntities(row.projectcategory_name ?? row.category),
    parentCategory: decodeEntities(row.parent_category),
    totalResourceCost:
      Number(row.total_resource_cost ?? row.totalResourceCost) || 0,
    hoursSpent,
    approvedHours:
      row.approved_hours != null
        ? Number(row.approved_hours) || 0
        : approvalStatus === "Approved"
          ? hoursSpent
          : 0,
    pendingHours:
      row.pending_hours != null
        ? Number(row.pending_hours) || 0
        : ["Pending", "Submitted"].includes(approvalStatus)
          ? hoursSpent
          : 0,
    rejectedHours:
      Number(row.rejected_hours) ||
      (approvalStatus === "Rejected" ? hoursSpent : 0),
    fromDate: dateOnly(row.from_date ?? row.fromDate),
    toDate: dateOnly(row.to_date ?? row.toDate),
    approvalStatus,
    approvedBy: decodeEntities(row.last_approved_by ?? row.approvedBy),
    submittedOn: dateOnly(row.last_submitted_on ?? row.submittedOn),
    approvedOn: dateOnly(row.last_approved_on ?? row.approvedOn),
    taskDescription: decodeEntities(
      row.task_description ?? row.remarks ?? row.taskDescription,
    ),
  };
}

function csvRow(values) {
  return values
    .map((value) => {
      let text = String(value ?? "");
      if (/^[=+\-@]/.test(text)) text = `'${text}`; // keep Excel from reading it as a formula
      return `"${text.replace(/"/g, '""')}"`;
    })
    .join(",");
}

export function useTimesheetReport() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [allRecords, setAllRecords] = useState([]);
  const [optionRecords, setOptionRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiFilters = useMemo(() => {
    if (
      !filters.project &&
      !filters.employee &&
      !filters.category &&
      !filters.startDate &&
      !filters.endDate
    ) {
      return EMPTY_API_FILTERS;
    }

    const project = optionRecords.find(
      (record) => record.projectCode === filters.project,
    );
    const employee = optionRecords.find(
      (record) => record.employeeId === filters.employee,
    );
    return {
      ...(project && filters.project
        ? { project_name: project.projectName || filters.project }
        : {}),
      ...(employee && filters.employee
        ? { employee_name: employee.employeeName || filters.employee }
        : {}),
      ...(filters.category
        ? { projectcategory_name: filters.category }
        : {}),
      ...(filters.startDate ? { from_date: filters.startDate } : {}),
      ...(filters.endDate ? { to_date: filters.endDate } : {}),
    };
  }, [filters, optionRecords]);

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => {
        if (!active) return null;
        setLoading(true);
        setError(null);
        return timesheetReportService.getReport(apiFilters);
      })
      .then((res) => {
        if (!active || !res) return;
        const records = (res.data ?? []).map(toRecord);
        setAllRecords(records);
        if (Object.keys(apiFilters).length === 0) setOptionRecords(records);
      })
      .catch((err) => {
        if (!active) return;
        setAllRecords([]);
        const timedOut = err.code === "ECONNABORTED" || !err.response;
        setError(
          err.response?.data?.message ||
            (timedOut
              ? "Timed out loading the timesheet report (the HRMS sync is slow). Try again."
              : "Failed to load the timesheet report."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiFilters]);

  const options = useMemo(() => {
    const projects = new Map();
    const employees = new Map();
    // Project category, for the Category filter — keyed on `record.category` itself
    // (projectcategory_name), not categoryCode: the HRMS grouped-row shape doesn't reliably
    // carry a project category CODE on every row (confirmed against projectTimesheet.controller.js
    // — the category breakdown is built per sub_category/projectcategory_code, but the flattened
    // per-employee rows coming back here don't consistently include it), which is exactly why the
    // dropdown came up empty keying off categoryCode. projectcategory_name is the field that's
    // actually populated, so it's the filter's identity here.
    const categories = new Map();
    optionRecords.forEach((record) => {
      if (record.projectCode)
        projects.set(
          record.projectCode,
          record.projectName || record.projectCode,
        );
      if (record.employeeId)
        employees.set(
          record.employeeId,
          record.employeeName || record.employeeId,
        );
      if (record.category) categories.set(record.category, record.category);
    });
    const sorted = (map, key) =>
      [...map.entries()]
        .map(([id, name]) => ({ [key]: id, name }))
        .sort((a, b) => a.name.localeCompare(b.name));
    return {
      projects: sorted(projects, "code"),
      employees: sorted(employees, "id"),
      categories: sorted(categories, "code"),
    };
  }, [optionRecords]);

  const summary = useMemo(
    () =>
      allRecords.reduce(
        (totals, record) => ({
          totalHours: totals.totalHours + record.hoursSpent,
          approvedHours: totals.approvedHours + record.approvedHours,
          pendingHours: totals.pendingHours + record.pendingHours,
          rejectedHours: totals.rejectedHours + record.rejectedHours,
        }),
        { totalHours: 0, approvedHours: 0, pendingHours: 0, rejectedHours: 0 },
      ),
    [allRecords],
  );

  const applyFilters = (nextFilters = draftFilters) => {
    if (
      nextFilters.startDate &&
      nextFilters.endDate &&
      nextFilters.startDate > nextFilters.endDate
    ) {
      toast.error("Start date must be on or before the end date", {
        id: "timesheet-date-range",
      });
      return;
    }
    setDraftFilters(nextFilters);
    setFilters(nextFilters);
    setPage(1);
  };

  const clearFilters = () => {
    setDraftFilters(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  // Exports every row matching the applied filters, not just the visible page
  const exportReport = () => {
    try {
      const all = allRecords;
      if (all.length === 0) {
        toast.error("No timesheet records to export");
        return;
      }

      const header = [
        "Emp ID",
        "Emp Name",
        "Designation",
        "Project Code",
        "Project Name",
        "Cat. Code",
        "Category",
        "Task Description",
        "Hours Spent",
        "From Date",
        "To Date",
        "Approval Status",
        "Approved By",
        "Submitted On",
        "Approved On",
      ];
      const rows = all.map((record) => [
        record.employeeId,
        record.employeeName,
        record.designation,
        record.projectCode,
        record.projectName,
        record.categoryCode,
        record.category,
        record.taskDescription,
        record.hoursSpent,
        record.fromDate,
        record.toDate,
        record.approvalStatus,
        record.approvedBy,
        record.submittedOn,
        record.approvedOn,
      ]);
      // The BOM makes Excel read the file as UTF-8
      const blob = new Blob(["﻿", [header, ...rows].map(csvRow).join("\r\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `timesheet-report-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to export the report");
    }
  };

  const totalPages = Math.max(1, Math.ceil(allRecords.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;

  return {
    draftFilters,
    setDraftFilters,
    filters,
    apiFilters,
    options,
    records: allRecords.slice(start, start + PAGE_SIZE),
    totalRecords: allRecords.length,
    page: currentPage,
    pageSize: PAGE_SIZE,
    totalPages,
    summary,
    loading,
    error,
    applyFilters,
    clearFilters,
    setPage,
    exportReport,
  };
}
