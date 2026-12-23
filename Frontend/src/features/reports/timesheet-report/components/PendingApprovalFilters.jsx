import { Select } from "./TimesheetFilters";

// "All Utilization" is the dropdown's placeholder (empty value)
const UTILIZATION_OPTIONS = [{ value: "overUtilized", label: "Over Utilized" }];

const EMPTY_FILTERS = {
  employeeId: "",
  categoryCode: "",
  projectName: "",
  utilizationStatus: "",
};

export function PendingApprovalFilters({
  filters,
  onChange,
  onApply,
  onClear,
  employees = [],
  projectNames = [],
  categoryCodes = [],
}) {
  const update = (key) => (event) =>
    onChange((current) => ({ ...current, [key]: event.target.value }));

  return (
    <section
      aria-label="Pending approval report filters"
      className="flex w-full flex-none flex-wrap items-end gap-3 overflow-visible rounded-lg border border-line-card bg-surface-card px-4 py-3"
    >
      <Select
        label="Employee"
        className="min-w-[150px] flex-1"
        value={filters.employeeId}
        options={employees}
        placeholder="All Employees"
        onChange={update("employeeId")}
      />
      <Select
        label="Project Category Code"
        className="min-w-[150px] flex-1"
        value={filters.categoryCode}
        options={categoryCodes}
        placeholder="All Project Categories"
        onChange={update("categoryCode")}
      />
      <Select
        label="Project Name"
        className="min-w-[150px] flex-1"
        value={filters.projectName}
        options={projectNames}
        placeholder="All Project Names"
        onChange={update("projectName")}
      />
      <Select
        label="Utilization"
        className="min-w-[150px] flex-1"
        value={filters.utilizationStatus}
        options={UTILIZATION_OPTIONS}
        placeholder="All Utilization"
        onChange={update("utilizationStatus")}
      />
      <button
        type="button"
        className="inline-flex h-[36px] w-[88px] flex-none items-center justify-center rounded bg-action-primary px-3 text-[14px] font-semibold tracking-[0.6px] text-ink-on-primary transition-colors hover:bg-action-primary-hover"
        onClick={() => onApply(filters)}
      >
        Apply
      </button>
      <button
        type="button"
        className="inline-flex h-[36px] w-[80px] flex-none items-center justify-center rounded border border-action-primary bg-surface-card px-3 text-[14px] font-normal tracking-[0.6px] text-action-primary transition-colors hover:bg-action-primary-soft"
        onClick={() => {
          onChange({ ...EMPTY_FILTERS });
          onClear();
        }}
      >
        Clear
      </button>
    </section>
  );
}
