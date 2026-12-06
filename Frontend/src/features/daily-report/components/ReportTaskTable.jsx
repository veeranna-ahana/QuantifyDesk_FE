import { useState } from "react";
import { Check, RotateCw, Eye, Zap } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { NotesModal } from "./NotesModal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/Table";
import { cn } from "@/lib/cn";

const COLUMNS = [
  "Task Classification",
  "Task",
  "Owner",
  "Role",
  "Task Type",
  "Unit",
  "Risk Category",
  "Planned Date",
  "Actual & Variance",
  "Remarks & Blockers",
];

// "Last Completed" is only shown on the Last Completed tab; everywhere else it's plain "Completed".
function ClassificationBadge({ value, lastCompleted }) {
  const v = (value || "").toUpperCase();
  const base = "font-bold uppercase tracking-wide";
  if (lastCompleted)
    return (
      <Badge variant="success" shape="chip" size="sm" className={base}>
        <Check className="h-3 w-3" strokeWidth={3} />
        Last Completed
      </Badge>
    );
  if (v === "COMPLETED")
    return (
      <Badge variant="success" shape="chip" size="sm" className={base}>
        <Check className="h-3 w-3" strokeWidth={3} />
        Completed
      </Badge>
    );
  if (v.includes("PROGRESS"))
    return (
      <Badge variant="info" shape="chip" size="sm" className={base}>
        <RotateCw className="h-3 w-3" strokeWidth={2.5} />
        In-Progress
      </Badge>
    );
  if (v.includes("BLOCKED"))
    return (
      <Badge variant="danger" shape="chip" size="sm" className={base} dot>
        Blocked
      </Badge>
    );
  return (
    <Badge variant="neutral" shape="chip" size="sm" className={base} dot>
      {v || "Not Started"}
    </Badge>
  );
}

const Tag = ({ children }) => (
  <Badge variant="neutral" shape="chip" size="sm">
    {children}
  </Badge>
);

const VARIANCE_VARIANT = {
  success: "success",
  warning: "warning",
  neutral: "neutral",
};

/** "Awaiting: ..." / "Blocker: ..." get a coloured lead-in. */
function Remarks({ text }) {
  if (!text) return <span className="text-ink-muted">—</span>;
  const match = /^(awaiting:|blocker:)\s*(.*)$/i.exec(text);
  if (!match) return <span className="text-ink-secondary">{text}</span>;
  const isBlocker = match[1].toLowerCase() === "blocker:";
  return (
    <span className="text-ink-secondary">
      <span
        className={cn(
          "font-semibold",
          isBlocker ? "text-badge-danger-ink" : "text-badge-warning-ink",
        )}
      >
        {text.slice(0, match[1].length)}{" "}
      </span>
      {match[2]}
    </span>
  );
}

/** Task matrix inside one project card. */
export function ReportTaskTable({ tasks, showLastCompleted = false }) {
  const [notesTask, setNotesTask] = useState(null);
  return (
    <>
      <Table
        className="min-w-[1180px]"
        wrapperClassName="max-h-[420px] overflow-auto"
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
          {tasks.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={COLUMNS.length}
                className="py-10 text-center text-ink-muted"
              >
                No tasks matching the selected filters.
              </TableCell>
            </TableRow>
          )}
          {tasks.map((t, i) => (
            <TableRow key={t.id || i} className="align-top">
              <TableCell>
                <ClassificationBadge
                  value={t.classification}
                  lastCompleted={showLastCompleted && t.isLastCompleted}
                />
              </TableCell>
              <TableCell className="min-w-[200px]">
                <div className="font-medium">{t.taskName}</div>
                {t.taskCode && (
                  <div className="text-[11px] text-ink-muted">{t.taskCode}</div>
                )}
              </TableCell>
              <TableCell className="whitespace-nowrap font-medium">
                {t.ownerName}
              </TableCell>
              <TableCell>
                {/* Role / Task Type / Unit come from Quantify's own task_info row (role, task_type,
                  unit — see dailyReport.controller.js), not PMS. When that task was never mapped
                  in Quantify, these are genuinely null, not just a missing label — "Fullstack" /
                  "Development" / "1 Unit" used to be shown as made-up fallbacks regardless, which
                  made an unmapped task look fully configured. Showing "—" instead is the honest
                  signal that this task still needs its Role/Task Type/Unit set. */}
                <Tag>{t.role || t.ownerRole || "—"}</Tag>
              </TableCell>
              <TableCell>
                <Tag>{t.taskType || "—"}</Tag>
              </TableCell>
              <TableCell>
                <Tag>{t.unit || "—"}</Tag>
              </TableCell>
              <TableCell>
                <Tag>{t.riskCategory || "—"}</Tag>
              </TableCell>
              <TableCell className="whitespace-nowrap text-[11px]">
                <div className="font-medium">{t.plannedStart}</div>
                <div className="font-medium">— {t.plannedEnd}</div>
              </TableCell>
              <TableCell className="whitespace-nowrap text-[11px]">
                <div className="font-medium">{t.actualLine1 || "—"}</div>
                <div className="text-ink-muted">{t.actualLine2}</div>
                {t.varianceBadge && (
                  <Badge
                    variant={
                      VARIANCE_VARIANT[t.varianceBadge.type] ?? "neutral"
                    }
                    shape="chip"
                    size="sm"
                    className="mt-1"
                  >
                    {t.varianceBadge.type !== "neutral" && (
                      <Zap className="h-2.5 w-2.5" />
                    )}
                    {t.varianceBadge.label}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="min-w-[220px] text-[12px]">
                {t.task_uuid ? (
                  <button
                    type="button"
                    onClick={() => setNotesTask(t)}
                    className="shrink-0 rounded p-1 text-[#7458f5] hover:bg-[#7458f5]/10"
                    title="View task notes"
                    aria-label="View task notes"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                ) : (
                  <span className="text-ink-muted">—</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {notesTask && (
        <NotesModal
          taskUuid={notesTask.task_uuid}
          taskName={notesTask.taskName}
          onClose={() => setNotesTask(null)}
        />
      )}
    </>
  );
}
