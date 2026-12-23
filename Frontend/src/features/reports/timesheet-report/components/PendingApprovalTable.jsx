import { useEffect, useRef } from "react";

import { cn } from "@/lib/cn";
import { CategoryTag } from "./ResourceBreakdownTable";
import { getAllocationStatus } from "../utils/allocationStatus";

const thBase =
  "sticky top-0 z-[2] h-10 border-b border-line-table-head bg-surface-table-head px-3 text-[12px] font-semibold text-ink-secondary whitespace-nowrap";
const tdBase =
  "border-b border-[#F1F5F9] px-2.5 py-1.5 align-top text-[12px] whitespace-normal break-words";

function formatHours(hours) {
  if (
    hours == null ||
    String(hours).trim() === "" ||
    String(hours).trim() === "-"
  ) {
    return "—";
  }
  const numericHours = Number(hours);
  return Number.isFinite(numericHours) ? `${numericHours.toFixed(1)} hrs` : "—";
}

function pendingHoursColor(row) {
  const status = getAllocationStatus(row);
  if (status === "missingAllocation") return "text-amber-600";
  if (status === "underUtilized") return "text-green-600";
  if (status === "overUtilized") return "text-red-500";
  return "text-ink-primary";
}

export function PendingApprovalTable({ rows = [], loading = false }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
      containerRef.current.scrollLeft = 0;
    }
  }, [rows]);

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-line-card bg-surface-card shadow-1">
      <div
        ref={containerRef}
        className="min-h-0 flex-1 overflow-auto figma-table-scroll"
      >
        <table
          aria-label="Pending approval report"
          className="w-full border-separate border-spacing-0 text-left"
          style={{ tableLayout: "fixed" }}
        >
          <colgroup>
            <col style={{ width: "150px" }} />
            <col style={{ width: "150px" }} />
            <col style={{ width: "180px" }} />
            <col style={{ width: "150px" }} />
            <col style={{ width: "150px" }} />
            <col style={{ width: "170px" }} />
            <col style={{ width: "150px" }} />
            <col style={{ width: "145px" }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className={thBase}>
                Employee Name
              </th>
              <th scope="col" className={thBase}>
                Project Category Code
              </th>
              <th scope="col" className={thBase}>
                Project Name
              </th>
              <th scope="col" className={cn(thBase, "text-center")}>
                Allocated Hrs
              </th>
              <th scope="col" className={cn(thBase, "text-center")}>
                Approved Utilized Hrs
              </th>
              <th scope="col" className={cn(thBase, "text-center")}>
                Pending for Approval Hrs
              </th>
              <th scope="col" className={cn(thBase, "text-center")}>
                Total Utilized Hrs
              </th>
              <th scope="col" className={cn(thBase, "text-center")}>
                Team Lead
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row, index) => (
                <tr
                  key={`${row.memberId || row.memberName}-${row.projectCode}-${row.category}-${index}`}
                  className="group transition-colors hover:bg-surface-field-disabled"
                >
                  <td className={cn(tdBase, "font-medium text-ink-primary")}>
                    {row.memberName?.trim() || "—"}
                  </td>
                  <td className={cn(tdBase, "overflow-visible")}>
                    <CategoryTag category={row.category} />
                  </td>
                  <td className={cn(tdBase, "text-ink-primary")}>
                    {row.projectName || "—"}
                  </td>
                  <td
                    className={cn(
                      tdBase,
                      "text-center font-medium text-ink-primary",
                    )}
                  >
                    {formatHours(row.allocatedHours)}
                  </td>
                  <td
                    className={cn(
                      tdBase,
                      "text-center font-medium text-ink-primary",
                    )}
                  >
                    {formatHours(row.approvedHours)}
                  </td>
                  <td
                    className={cn(
                      tdBase,
                      "text-center font-medium",
                      pendingHoursColor(row),
                    )}
                  >
                    {formatHours(row.pendingHours)}
                  </td>
                  <td
                    className={cn(
                      tdBase,
                      "text-center font-medium text-ink-primary",
                    )}
                  >
                    {formatHours(row.totalUtilizedHours)}
                  </td>
                  <td
                    className={cn(
                      tdBase,
                      " text-center font-medium text-ink-primary",
                    )}
                  >
                    {row.teamLead || "—"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  className="py-6 px-3 text-center text-[13px] text-ink-muted"
                  colSpan={8}
                >
                  {loading
                    ? "Loading pending approval report..."
                    : "No pending approval records found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
