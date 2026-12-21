import { cn } from "@/lib/cn";
import { TimesheetSummary } from "./TimesheetSummary";

function SheetIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="h-4 w-4 shrink-0 stroke-current stroke-[1.6]"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2.25" y="1.75" width="11.5" height="12.5" rx="1.5" />
      <path d="M5 5h6M5 7.5h6M5 10h2.5" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="h-4 w-4 shrink-0 stroke-current stroke-[1.6]"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1.75 4.5h4l1.5 1.75h7v6.5H1.75V4.5Z" />
      <path d="M1.75 4.5V3.25h4L7.25 5h5.5" />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="h-4 w-4 shrink-0 stroke-current stroke-[1.6]"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="6" cy="5" r="2.25" />
      <path d="M1.75 13c.35-2.1 1.85-3.25 4.25-3.25s3.9 1.15 4.25 3.25" />
      <path d="M10 3.1a2.2 2.2 0 0 1 0 3.8m1.05 2.2c1.65.35 2.6 1.3 2.95 2.9" />
    </svg>
  );
}

function CalendarCheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="h-4 w-4 shrink-0 stroke-current stroke-[1.6]"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="3" width="12" height="11" rx="1.5" />
      <path d="M5 1.75v2.5M11 1.75v2.5M2 6.25h12m-8.5 4 1.5 1.5 3-3" />
    </svg>
  );
}

function ApprovalIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="h-4 w-4 shrink-0 stroke-current stroke-[1.6]"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="8" cy="8" r="6.25" />
      <path d="m5.25 8 1.8 1.8 3.8-4" />
    </svg>
  );
}

function Tab({ active, icon, label, count, onClick }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 flex-none snap-start items-center justify-center gap-1 whitespace-nowrap rounded-md px-1.5 text-[11px] font-normal transition-colors",
        active
          ? "bg-action-primary font-medium text-ink-on-primary hover:bg-action-primary-hover"
          : "bg-transparent text-ink-secondary hover:bg-surface-field-disabled hover:text-ink-primary",
      )}
    >
      {icon}
      <span>{label}</span>
      {count && (
        <span
          className={cn(
            "hidden min-h-[16px] items-center justify-center rounded-full px-[5px] text-[10px] font-medium leading-[12px] sm:inline-flex",
            active
              ? "bg-white/90 font-semibold text-action-primary"
              : "bg-action-primary-soft text-ink-secondary",
          )}
        >
          {count}
        </span>
      )}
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
        icon={<SheetIcon />}
        label={
          <>
            <span className="hidden xl:inline">Timesheet Report</span>
            <span className="xl:hidden">Timesheet</span>
          </>
        }
        count={timesheetCountLoading ? "Loading…" : `${timesheetCount} Entries`}
        onClick={() => onTabChange("timesheet")}
      />
      <Tab
        active={activeTab === "projects"}
        icon={<FolderIcon />}
        label={
          <>
            <span className="hidden xl:inline">Project-wise Summary</span>
            <span className="xl:hidden">Projects</span>
          </>
        }
        count={projectCountLoading ? "Loading…" : `${projectCount} Projects`}
        onClick={() => onTabChange("projects")}
      />
      <Tab
        active={activeTab === "resources"}
        icon={<PeopleIcon />}
        label={
          <>
            <span className="hidden xl:inline">Resource Breakdown</span>
            <span className="xl:hidden">Resources</span>
          </>
        }
        count={resourceCountLoading ? "Loading…" : `${resourceCount} Logs`}
        onClick={() => onTabChange("resources")}
      />
      <Tab
        active={activeTab === "submitted"}
        icon={<CalendarCheckIcon />}
        label={
          <>
            <span className="hidden xl:inline">Timesheet Not Submitted Report</span>
            <span className="xl:hidden">Submitted</span>
          </>
        }
        count={
          submittedCountLoading
            ? "Loading…"
            : `${submittedCount} Employees`
        }
        onClick={() => onTabChange("submitted")}
      />
      <Tab
        active={activeTab === "pendingApproval"}
        icon={<ApprovalIcon />}
        label={
          <>
            <span className="hidden xl:inline">Pending Approval Report</span>
            <span className="xl:hidden">Pending Approval</span>
          </>
        }
        count={
          pendingApprovalCountLoading
            ? "Loading…"
            : `${pendingApprovalCount} Records`
        }
        onClick={() => onTabChange("pendingApproval")}
      />
      {/* <div className="ml-auto flex-none pl-2">
        <TimesheetSummary stats={stats} />
      </div> */}
    </div>
  );
}

export const ReportTabs = ResourceBreakdownTabs;