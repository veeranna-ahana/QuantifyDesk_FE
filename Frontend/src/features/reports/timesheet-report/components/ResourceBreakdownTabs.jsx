import { cn } from "@/lib/cn";
import { TimesheetSummary } from "./TimesheetSummary";

// Count pill sits in front of the label (no icon) to keep every tab within the bar
function Tab({ active, label, count, onClick }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 flex-none snap-start items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-1.5 text-[11px] font-normal transition-colors",
        active
          ? "bg-action-primary font-medium text-ink-on-primary hover:bg-action-primary-hover"
          : "bg-transparent text-ink-secondary hover:bg-surface-field-disabled hover:text-ink-primary",
      )}
    >
      {count != null && (
        <span
          className={cn(
            "inline-flex min-h-[16px] min-w-[20px] items-center justify-center rounded-full px-[5px] text-[10px] font-semibold leading-[12px]",
            active
              ? "bg-white/90 text-action-primary"
              : "bg-action-primary-soft text-ink-secondary",
          )}
        >
          {count}
        </span>
      )}
      <span>{label}</span>
    </button>
  );
}

export function ResourceBreakdownTabs({
  activeTab,
  onTabChange,
  timesheetCount,
  timesheetCountLoading = false,
  projectCount,
  projectCountLoading = false,
  resourceCount,
  resourceCountLoading = false,
  submittedCount,
  submittedCountLoading = false,
  pendingApprovalCount,
  pendingApprovalCountLoading = false,
  stats,
}) {
  return (
    <div
      role="tablist"
      aria-label="Timesheet report views"
      className="flex h-12 min-h-[48px] w-full min-w-0 flex-none snap-x snap-mandatory items-center gap-0.5 overflow-x-auto overflow-y-hidden rounded-xl border border-line-card bg-surface-card px-1.5 py-1 shadow-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <Tab
        active={activeTab === "timesheet"}
        label={
          <>
            <span className="hidden xl:inline">Timesheet Report</span>
            <span className="xl:hidden">Timesheet</span>
          </>
        }
        count={timesheetCountLoading ? "…" : timesheetCount}
        onClick={() => onTabChange("timesheet")}
      />
      <Tab
        active={activeTab === "projects"}
        label={
          <>
            <span className="hidden xl:inline">Project-wise Summary</span>
            <span className="xl:hidden">Projects</span>
          </>
        }
        count={projectCountLoading ? "…" : projectCount}
        onClick={() => onTabChange("projects")}
      />
      <Tab
        active={activeTab === "resources"}
        label={
          <>
            <span className="hidden xl:inline">Resource Breakdown</span>
            <span className="xl:hidden">Resources</span>
          </>
        }
        count={resourceCountLoading ? "…" : resourceCount}
        onClick={() => onTabChange("resources")}
      />
      <Tab
        active={activeTab === "submitted"}
        label={
          <>
            <span className="hidden xl:inline">
              Timesheet Not Submitted Report
            </span>
            <span className="xl:hidden">Submitted</span>
          </>
        }
        count={submittedCountLoading ? "…" : submittedCount}
        onClick={() => onTabChange("submitted")}
      />
      <Tab
        active={activeTab === "pendingApproval"}
        label={
          <>
            <span className="hidden xl:inline">Pending Approval Report</span>
            <span className="xl:hidden">Pending Approval</span>
          </>
        }
        count={pendingApprovalCountLoading ? "…" : pendingApprovalCount}
        onClick={() => onTabChange("pendingApproval")}
      />
      {/* <div className="ml-auto flex-none pl-2">
        <TimesheetSummary stats={stats} />
      </div> */}
    </div>
  );
}

export const ReportTabs = ResourceBreakdownTabs;
