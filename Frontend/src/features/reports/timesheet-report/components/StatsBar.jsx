import { TimesheetSummary } from "./TimesheetSummary";

// Total Hours / Approved / Pending badges — shown above the table regardless
// of which tab (Timesheet Report / Project-wise Summary / Resource Breakdown)
// is active.
export function StatsBar({ stats }) {
  return (
    <section
      aria-label="Timesheet stats"
      className="flex h-12 min-h-[48px] w-full min-w-0 flex-none items-center gap-1 rounded-xl border border-line-card bg-surface-card px-2 py-1 shadow-1"
    >
      <TimesheetSummary stats={stats} />
    </section>
  );
}
