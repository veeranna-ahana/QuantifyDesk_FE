import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";

import { useTaskInfo } from "../hooks/useTaskInfo";

import { MilestoneAccordion } from "./MilestoneAccordion";
import { TaskFilters } from "./TaskFilters";
import { TaskTable } from "./TaskTable";

const EMPTY_PROJECT_CONTEXT = { projectName: "", pmsId: "" };

// Read-only Task Info: mode="import" (wizard step 2, with filters and Back/Next) or mode="view"
export function TaskInfoPanel({
  mode,
  onBack,
  onNext,
  nextLoading = false,
  milestones,
  projectContext = EMPTY_PROJECT_CONTEXT,
}) {
  const task = useTaskInfo(milestones);
  const isImport = mode === "import";

  return (
    <div className="flex w-full flex-col gap-4">
      {isImport && <TaskFilters task={task} projectContext={projectContext} />}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-2 p-3">
          {task.paginatedMilestones.length === 0 && (
            <p className="py-8 text-center text-sm text-ink-muted">
              No milestones match your search.
            </p>
          )}
          {task.paginatedMilestones.map((m) => (
            <MilestoneAccordion
              key={m.id}
              milestone={m}
              expanded={Boolean(task.expanded[m.id])}
              onToggle={() => task.toggleMilestone(m.id)}
            >
              <TaskTable tasks={m.tasks} />
            </MilestoneAccordion>
          ))}
        </div>
        <Pagination
          page={task.page}
          totalPages={task.totalPages}
          totalItems={task.totalItems}
          pageSize={task.pageSize}
          onPageChange={task.setPage}
          itemLabel="milestones"
        />
      </Card>

      {isImport && (
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onBack}>
            Back
          </Button>
          <Button
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={onNext}
            isLoading={nextLoading}
            disabled={nextLoading}
          >
            Save and Next
          </Button>
        </div>
      )}
    </div>
  );
}
