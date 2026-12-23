import { useEffect, useRef } from "react";

import { cn } from "@/lib/cn";
import { formatDateDDMMMYYYY } from "@/lib/date";

const thBase =
  "sticky top-0 z-10 h-11 border-b border-line-table-head bg-surface-table-head px-3 text-[12px] font-semibold text-ink-secondary whitespace-nowrap";
const tdBase =
  "border-b border-[#F1F5F9] px-3 py-2 align-top text-[12px] whitespace-normal break-words";

export function SubmittedTimesheetTable({ rows = [], loading = false }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
      containerRef.current.scrollLeft = 0;
    }
  }, [rows]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full min-h-0 flex-1 overflow-auto figma-table-scroll"
    >
      <table
        aria-label="Timesheet submission report"
        className="w-full border-separate border-spacing-0 text-left"
        style={{ tableLayout: "fixed" }}
      >
        <colgroup>
          <col style={{ width: "130px" }} />
          <col style={{ width: "260px" }} />
          <col style={{ width: "150px" }} />
          <col style={{ width: "150px" }} />
          <col style={{ width: "180px" }} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className={thBase}>
              Employee ID
            </th>
            <th scope="col" className={thBase}>
              Employee Name
            </th>
            <th scope="col" className={thBase}>
              From Date
            </th>
            <th scope="col" className={thBase}>
              To Date
            </th>
            <th scope="col" className={thBase}>
              Submission Status
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                className="px-4 py-8 text-center text-[12px] text-ink-muted"
                colSpan={5}
              >
                {loading
                  ? "Loading timesheet submission report..."
                  : "No timesheet submission records found."}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => {
              const isSubmitted = row.status === "All submitted";
              return (
                <tr
                  key={row.employeeId || index}
                  className="transition-colors hover:bg-surface-field-disabled"
                >
                  <td className={cn(tdBase, "font-mono text-ink-muted")}>
                    {row.employeeId || "—"}
                  </td>
                  <td className={cn(tdBase, "font-medium text-ink-primary")}>
                    {row.employeeName || "—"}
                  </td>
                  <td className={cn(tdBase, "text-ink-secondary")}>
                    {formatDateDDMMMYYYY(row.fromDate)}
                  </td>
                  <td className={cn(tdBase, "text-ink-secondary")}>
                    {formatDateDDMMMYYYY(row.toDate)}
                  </td>
                  <td className={tdBase}>
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium",
                        isSubmitted
                          ? "bg-badge-brand-bg text-badge-brand-ink"
                          : "bg-badge-danger-bg text-badge-danger-ink",
                      )}
                    >
                      {row.status || "—"}
                    </span>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
