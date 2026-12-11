import { Fragment, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/Table";
import { statusVariant } from "@/lib/status";

import { useEmployeeCategoryTimesheetDetails } from "../hooks/useEmployeeCategoryTimesheetDetails";
import { useTimesheet } from "../hooks/useTimesheet";
import { formatDayMonthYear } from "../utils/formatProjectDate";
import { WeekdayDatePicker } from "./WeekdayDateInput"

// One row per employee (aggregated across all their timesheet entries for this project
// category) — this is the real shape GET /api/hrms/timesheets-by-category returns, not a
// row per day/task entry.
const COLUMNS = [
  "Emp Id",
  "Emp Name",
  "Designation",
  "Department",
  "Project Code",
  "Category",
  "From Date",
  "To Date",
  "Total Hours",
  "Approved",
  "Pending",
  "Rejected",
  "Status",
  "Last Approved By",
  "Last Approved On",
];

const DETAIL_COLUMNS = [
  { key: "employeeId", label: "Emp ID", width: 100 },
  { key: "employeeName", label: "Emp Name", width: 120 },
  { key: "projectCode", label: "Project Code", width: 100 },
  { key: "category", label: "Category", width: 130 },
  { key: "hoursSpent", label: "Hours Spent", width: 90 },
  { key: "fromDate", label: "From Date", width: 100 },
  { key: "toDate", label: "To Date", width: 100 },
  { key: "approvalStatus", label: "Approval Status", width: 120 },
  { key: "approvedBy", label: "Approved By", width: 120 },
  { key: "submittedOn", label: "Submitted On", width: 110 },
  { key: "approvedOn", label: "Approved On", width: 110 },
];

function ChevronIcon({ open }) {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform duration-150 ${open ? "rotate-90" : ""}`}
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

function EmployeeDetailsTable({ detail }) {
  if (detail?.loading) {
    return (
      <div className="px-4 py-3 text-[12px] text-ink-muted">
        Loading timesheet details…
      </div>
    );
  }
  if (detail?.error) {
    return (
      <div
        role="alert"
        className="m-3 rounded-md border border-badge-danger-line bg-badge-danger-bg px-3 py-1.5 text-[12px] leading-4 text-badge-danger-ink"
      >
        {detail.error}
      </div>
    );
  }
  if (!detail?.records?.length) {
    return (
      <div className="px-4 py-3 text-[12px] text-ink-muted">
        No timesheet entries for this category.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border-y border-line-table-head bg-surface-subtle">
      <Table className="min-w-[1870px] table-fixed">
        <colgroup>
          {DETAIL_COLUMNS.map((column) => (
            <col key={column.key} style={{ width: `${column.width}px` }} />
          ))}
        </colgroup>
        <TableHead>
          <TableRow className="hover:bg-transparent">
            {DETAIL_COLUMNS.map((column) => (
              <TableHeaderCell
                key={column.key}
                className="h-[34px] bg-surface-table-head px-2.5 text-[12px]"
              >
                {column.label}
              </TableHeaderCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {detail.records.map((record, index) => (
            <TableRow key={`${record.projectCode}-${record.fromDate}-${index}`}>
              {DETAIL_COLUMNS.map((column) => {
                const value = record[column.key];
                if (column.key === "employeeName") {
                  return (
                    <TableCell
                      key={column.key}
                      className="px-2.5 font-semibold text-ink-primary"
                    >
                      {value || "—"}
                    </TableCell>
                  );
                }
                
                if (
                 
                  column.key === "category"
                ) {
                  return (
                    <TableCell
                      key={column.key}
                      className="px-2.5 text-ink-secondary"
                      title={value}
                    >
                      {value || "—"}
                    </TableCell>
                  );
                }
                if (
                  column.key === "fromDate" ||
                  column.key === "toDate" ||
                  column.key === "submittedOn" ||
                  column.key === "approvedOn"
                ) {
                  return (
                    <TableCell
                      key={column.key}
                      className="px-2.5 text-ink-secondary"
                    >
                      {formatDayMonthYear(value)}
                    </TableCell>
                  );
                }
                if (column.key === "hoursSpent") {
                  return (
                    <TableCell key={column.key} className="px-2.5 tabular-nums">
                      <span className="font-bold">{value}</span>
                      <span className="ml-0.5 text-[11px] text-ink-muted">
                        hrs
                      </span>
                    </TableCell>
                  );
                }
                if (column.key === "approvalStatus") {
                  return (
                    <TableCell key={column.key} className="px-2.5">
                      <Badge variant={statusVariant(value)} dot size="sm">
                        {value || "—"}
                      </Badge>
                    </TableCell>
                  );
                }
                return (
                  <TableCell key={column.key} className="px-2.5">
                    {value || "—"}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/** Timesheet Data tab: filters, hour summary pills, per-employee table, pagination. */
export function TimesheetPanel({ projectcategoryCode }) {
  const ts = useTimesheet(projectcategoryCode);
  const [expandedEmployee, setExpandedEmployee] = useState(null);
  const { load, get } = useEmployeeCategoryTimesheetDetails();

  const toggleEmployee = (employeeId) => {
    const key = `${employeeId}|${projectcategoryCode}`;
    setExpandedEmployee((current) => (current === key ? null : key));
    load(employeeId, projectcategoryCode, ts.filters);
  };

  if (!ts.hasCategory) {
    return (
      <Card className="p-8 text-center text-sm text-ink-muted">
        No project category is set for this project, so there's nothing to look
        up in HRMS timesheets yet.
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <Select
            size="md"
            label="Select Employee"
            placeholder="Select Employee"
            value={ts.employee}
            options={ts.employees}
            onChange={(e) => ts.setEmployee(e.target.value)}
            wrapperClassName="w-44"
          />
          <WeekdayDatePicker
  onlyWeekday="monday"
  label="From"
  placeholder="Select Monday"
  value={ts.from}
  onChange={(iso) => ts.setFrom(iso)}
  wrapperClassName="w-40"
/>
<WeekdayDatePicker
  onlyWeekday="sunday"
  label="To"
  placeholder="Select Sunday"
  value={ts.to}
  onChange={(iso) => ts.setTo(iso)}
   minDate={ts.from || undefined} 
  wrapperClassName="w-40"
/>
          <Button
            onClick={() => {
              setExpandedEmployee(null);
              ts.apply();
            }}
          >
            Apply
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral" shape="chip" dot>
            Total Hours: {ts.summary.total} hrs
          </Badge>
          <Badge variant="success" shape="chip" dot>
            Approved: {ts.summary.approved} hrs
          </Badge>
          <Badge variant="warning" shape="chip" dot>
            Pending: {ts.summary.pending} hrs
          </Badge>
          <Badge variant="danger" shape="chip" dot>
            Rejected: {ts.summary.rejected} hrs
          </Badge>
        </div>
      </div>

      {ts.error && (
        <p className="px-4 pb-2 text-xs text-badge-danger-ink">{ts.error}</p>
      )}

      <Table
        className="min-w-[1400px]"
        wrapperClassName="max-h-[55vh] overflow-y-auto"
      >
        <TableHead>
          <TableRow className="hover:bg-transparent">
            {COLUMNS.map((c) => (
              <TableHeaderCell
                key={c}
                className="sticky top-0 z-20 bg-surface-table-head shadow-[0_1px_0_0_rgba(0,0,0,0.08)]"
              >
                {c}
              </TableHeaderCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {ts.loading && (
            <TableRow>
              <TableCell
                colSpan={COLUMNS.length}
                className="py-8 text-center text-ink-muted"
              >
                Loading timesheet data…
              </TableCell>
            </TableRow>
          )}
          {!ts.loading && ts.rows.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={COLUMNS.length}
                className="py-8 text-center text-ink-muted"
              >
                No timesheet records found.
              </TableCell>
            </TableRow>
          )}
          {!ts.loading &&
            ts.rows.map((r) => {
              const key = `${r.employee_id}|${projectcategoryCode}`;
              const isOpen = expandedEmployee === key;
              const detail = get(
                r.employee_id,
                projectcategoryCode,
                ts.filters,
              );
              return (
                <Fragment key={r.employee_id}>
                  <TableRow>
                    <TableCell className="font-semibold">
                      <div className="flex items-center gap-1">
                        {r.employee_id ? (
                          <button
                            type="button"
                            aria-label={
                              isOpen
                                ? `Collapse timesheet details for ${r.employee_id}`
                                : `Expand timesheet details for ${r.employee_id}`
                            }
                            aria-expanded={isOpen}
                            onClick={() => toggleEmployee(r.employee_id)}
                            className="flex h-5 w-5 flex-none items-center justify-center rounded text-ink-muted hover:bg-action-primary-soft hover:text-action-primary"
                          >
                            <ChevronIcon open={isOpen} />
                          </button>
                        ) : (
                          <span className="inline-block h-5 w-5 flex-none" />
                        )}
                        {r.employee_id ? (
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleEmployee(r.employee_id)}
                            className="font-semibold text-action-primary hover:underline"
                          >
                            {r.employee_id}
                          </button>
                        ) : (
                          "—"
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {r.employee_name || "—"}
                    </TableCell>
                    <TableCell className="text-ink-secondary">
                      {r.designation || "—"}
                    </TableCell>
                    <TableCell className="text-ink-secondary">
                      {r.department || "—"}
                    </TableCell>
                    <TableCell>{r.project_code || "—"}</TableCell>
                    <TableCell className="text-ink-secondary">
                      {r.projectcategory_name || r.projectcategory_code || "—"}
                    </TableCell>
                    <TableCell>
                      {r.from_date ? formatDayMonthYear(r.from_date) : "—"}
                    </TableCell>
                    <TableCell>
                      {r.to_date ? formatDayMonthYear(r.to_date) : "—"}
                    </TableCell>
                    <TableCell>{r.total_hours ?? 0} hrs</TableCell>
                    <TableCell>{r.approved_hours ?? 0} hrs</TableCell>
                    <TableCell>{r.pending_hours ?? 0} hrs</TableCell>
                    <TableCell>{r.rejected_hours ?? 0} hrs</TableCell>
                    <TableCell>
                      <Badge
                        variant={statusVariant(r.overall_status)}
                        dot
                        size="sm"
                      >
                        {r.overall_status || "—"}
                      </Badge>
                    </TableCell>
                    <TableCell>{r.last_approved_by || "—"}</TableCell>
                    <TableCell className="text-ink-secondary">
                      {r.last_approved_on
                        ? formatDayMonthYear(r.last_approved_on)
                        : "—"}
                    </TableCell>
                  </TableRow>
                  {isOpen && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell
                        colSpan={COLUMNS.length}
                        className="p-0 align-top"
                      >
                        <EmployeeDetailsTable detail={detail} />
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              );
            })}
        </TableBody>
      </Table>

      <Pagination
        page={ts.page}
        totalPages={ts.totalPages}
        totalItems={ts.totalItems}
        pageSize={ts.pageSize}
        onPageChange={ts.setPage}
        itemLabel="employees"
      />
    </Card>
  );
}
