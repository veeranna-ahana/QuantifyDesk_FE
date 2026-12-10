import { useCallback, useRef, useState } from "react";

import { getEmployeeCategoryTimesheetDetails } from "../services/importProjectService";

function normalizeDate(value) {
  if (!value) return "";
  const date = String(value).trim();
  const ddmmyyyy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(date);
  if (ddmmyyyy) {
    const [, day, month, year] = ddmmyyyy;
    return `${year}-${month}-${day}`;
  }
  return date;
}

function toDetailRecord(raw, employee = {}) {
  return {
    employeeId: employee.employee_id || "",
    employeeName: employee.employee_name || "",
    designation: employee.designation || "",
    projectCode: raw.project_code || "",
    projectName: raw.project_name || "",
    categoryCode: raw.projectcategory_code || "",
    category: raw.projectcategory_name || "",
    taskDescription: raw.task_description || raw.remarks || "",
    hoursSpent: Number(raw.number_of_hours) || 0,
    fromDate: normalizeDate(raw["From Date"]),
    toDate: normalizeDate(raw["To Date"]),
    approvalStatus: raw.approval_status || "",
    approvedBy: raw.approved_by || "",
    submittedOn: normalizeDate(raw.submitted_on),
    approvedOn: normalizeDate(raw.approved_on),
  };
}

export function useEmployeeCategoryTimesheetDetails() {
  const [byKey, setByKey] = useState({});
  const requests = useRef(new Map());

  const load = useCallback(
    (employeeId, projectcategoryCode, filters = {}) => {
      if (!employeeId || !projectcategoryCode) return Promise.resolve();

      const key = `${employeeId}|${projectcategoryCode}|${JSON.stringify(filters)}`;
      const existing = byKey[key];
      if (existing && !existing.loading && !existing.error) {
        return Promise.resolve();
      }
      if (requests.current.has(key)) return requests.current.get(key);

      setByKey((previous) => ({
        ...previous,
        [key]: {
          loading: true,
          error: null,
          records: previous[key]?.records || [],
        },
      }));

      const request = getEmployeeCategoryTimesheetDetails(
        employeeId,
        projectcategoryCode,
        filters,
      )
        .then((response) => {
          const block = response?.data?.[0] || {};
          const records = (block.ProjectDetails || []).map((raw) =>
            toDetailRecord(raw, block.EmployeeInformation),
          );
          setByKey((previous) => ({
            ...previous,
            [key]: { loading: false, error: null, records },
          }));
        })
        .catch((error) => {
          const timedOut =
            error.code === "ECONNABORTED" || !error.response;
          const message =
            error.response?.data?.message ||
            (timedOut
              ? "Timed out loading details. Try again."
              : "Failed to load employee timesheet details.");
          setByKey((previous) => ({
            ...previous,
            [key]: { loading: false, error: message, records: [] },
          }));
        })
        .finally(() => {
          requests.current.delete(key);
        });

      requests.current.set(key, request);
      return request;
    },
    [byKey],
  );

  const get = useCallback(
    (employeeId, projectcategoryCode, filters = {}) =>
      byKey[
        `${employeeId}|${projectcategoryCode}|${JSON.stringify(filters)}`
      ],
    [byKey],
  );

  return { load, get };
}
