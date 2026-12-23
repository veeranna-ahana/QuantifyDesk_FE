import { useState } from "react";
import { Eye } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/IconButton";
import { NotesModal } from "@/features/daily-report/components/NotesModal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/Table";
import { statusVariant } from "@/lib/status";

const COLUMNS = [
  "Task ID",
  "Milestone",
  "Task Title",
  "Owner",
  "Planned Start",
  "Planned End",
  "Actual Start",
  "Actual End",
  "Allocation",
  "Status",
  "Risk Category",
  "Remarks",
];
// Read-only tasks of one milestone; every column is PMS-owned
export function TaskTable({ tasks }) {
  const [notesTask, setNotesTask] = useState(null);

  return (
    <>
      <Table
        className="min-w-[1100px] whitespace-nowrap border-t border-line-card border-separate border-spacing-0"
        wrapperClassName="max-h-[420px] overflow-auto"
      >
        <TableHead>
          <TableRow className="hover:bg-transparent">
            {COLUMNS.map((c) => (
              <TableHeaderCell
                key={c}
                className="sticky top-0 z-20 shadow-[0_1px_0_0_rgba(0,0,0,0.08)] bg-surface-table-head"
              >
                {c}
              </TableHeaderCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {tasks.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="font-mono text-xs text-ink-muted">
                {t.taskId}
              </TableCell>
              <TableCell>{t.milestoneShort || "Discovery"}</TableCell>
              <TableCell className="font-semibold">{t.title}</TableCell>
              <TableCell>{t.owner}</TableCell>
              <TableCell>{t.plannedStart}</TableCell>
              <TableCell>{t.plannedEnd}</TableCell>
              <TableCell>{t.actualStart}</TableCell>
              <TableCell>{t.actualEnd ?? "—"}</TableCell>
              <TableCell className="font-semibold">{t.allocation}</TableCell>
              <TableCell>
                <Badge variant={statusVariant(t.status)} size="sm">
                  {t.status}
                </Badge>
              </TableCell>
              <TableCell>
                <span className="text-xs">{t.riskCategory || "—"}</span>
              </TableCell>
              <TableCell>
                {t.pmsTaskUuid ? (
                  <IconButton
                    size="sm"
                    variant="ghost"
                    label="View task notes"
                    onClick={() => setNotesTask(t)}
                    className="text-action-primary hover:bg-action-primary-soft"
                  >
                    <Eye className="h-4 w-4" />
                  </IconButton>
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
          taskUuid={notesTask.pmsTaskUuid}
          taskName={notesTask.title}
          onClose={() => setNotesTask(null)}
        />
      )}
    </>
  );
}
