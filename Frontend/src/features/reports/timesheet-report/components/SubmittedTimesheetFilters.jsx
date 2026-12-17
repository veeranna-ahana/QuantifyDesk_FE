import { Select } from "./TimesheetFilters";

export function SubmittedTimesheetFilters({
  employee,
  employees = [],
  onChange,
  onApply,
  onClear,
}) {
  return (
    <section
      aria-label="Timesheet submission filters"
      className="flex w-full flex-none flex-wrap items-end gap-3 overflow-visible rounded-lg border border-line-card bg-surface-card px-4 py-3"
    >
      <Select
        label="Employee"
        className="w-[260px] flex-none"
        value={employee}
        options={employees}
        placeholder="All Employees"
        onChange={(event) => onChange(event.target.value)}
      />
      <button
        type="button"
        className="inline-flex h-[36px] w-[88px] flex-none items-center justify-center rounded bg-action-primary px-3 text-[14px] font-semibold tracking-[0.6px] text-ink-on-primary transition-colors hover:bg-action-primary-hover"
        onClick={() => onApply(employee)}
      >
        Apply
      </button>
      <button
        type="button"
        className="inline-flex h-[36px] w-[80px] flex-none items-center justify-center rounded border border-action-primary bg-surface-card px-3 text-[14px] font-normal tracking-[0.6px] text-action-primary transition-colors hover:bg-action-primary-soft"
        onClick={onClear}
      >
        Clear
      </button>
    </section>
  );
}
