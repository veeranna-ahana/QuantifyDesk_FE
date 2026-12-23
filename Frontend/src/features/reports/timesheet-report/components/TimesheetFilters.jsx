import { useState, useRef, useEffect, useMemo } from "react";
import { cn } from "@/lib/cn";
import { WeekdayDatePicker } from "../../../projects/components/WeekdayDateInput";

const MAX_OPTION_LABEL_LENGTH = 60;

function truncateLabel(label) {
  if (typeof label !== "string" || label.length <= MAX_OPTION_LABEL_LENGTH) {
    return label;
  }
  return `${label.slice(0, MAX_OPTION_LABEL_LENGTH - 1).trimEnd()}…`;
}

function ChevronDownIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

// --- CUSTOM SEARCHABLE SELECT (Inline Search) ---
export function Select({
  label,
  value,
  options,
  placeholder,
  onChange,
  className,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm(""); // Reset search when closing
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus the input when the dropdown opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.value === value);

  // If open, show what the user is typing. If closed, show the selected label or placeholder.
  const displayValue = isOpen
    ? searchTerm
    : selectedOption
      ? selectedOption.label
      : placeholder;

  // Filter options based on search
  const filteredOptions = useMemo(() => {
    if (!searchTerm) return options;
    const lowerSearch = searchTerm.toLowerCase();
    return options.filter((opt) =>
      String(opt.label).toLowerCase().includes(lowerSearch),
    );
  }, [options, searchTerm]);

  const handleSelect = (selectedValue) => {
    onChange({ target: { value: selectedValue } });
    setIsOpen(false);
    setSearchTerm("");
  };

  return (
    <div
      className={cn("relative flex flex-col gap-0.5", className)}
      ref={dropdownRef}
    >
      <span className="mb-0.5 whitespace-nowrap text-[12px] font-semibold leading-[14px] text-ink-secondary">
        {label}
      </span>

      {/* Trigger / Search Input */}
      <div className="relative flex h-[36px] w-full items-center">
        <input
          ref={inputRef}
          type="text"
          className={cn(
            "h-[36px] w-full appearance-none truncate rounded border border-line-field bg-surface-card pl-2.5 pr-8 text-[12px] font-normal leading-[14px] outline-none transition-[border-color,box-shadow] focus:border-action-primary focus:ring-2 focus:ring-action-primary-ring/40",
            displayValue ? "text-ink-primary" : "text-ink-muted",
          )}
          placeholder={placeholder}
          value={displayValue}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onClick={() => setIsOpen(true)}
        />

        {/* Chevron Icon */}
        <span
          className={cn(
            "pointer-events-none absolute right-2 flex h-4 w-4 items-center text-line-default transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        >
          <ChevronDownIcon />
        </span>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 top-[100%] z-[999] mt-1 w-max min-w-full max-w-[min(480px,calc(100vw-2rem))] rounded-md border border-line-field bg-surface-card shadow-lg">
          <ul className="m-0 max-h-[280px] list-none overflow-y-auto p-1">
            <li
              className="cursor-pointer rounded px-2 py-1.5 text-[12px] text-ink-muted hover:bg-action-primary-soft"
              onClick={() => handleSelect("")}
            >
              {placeholder}
            </li>
            {filteredOptions.length === 0 ? (
              <li className="px-2 py-2 text-center text-[12px] text-ink-muted">
                No results found
              </li>
            ) : (
              filteredOptions.map((option) => (
                <li
                  key={option.value}
                  onClick={() => handleSelect(option.value)}
                  className={cn(
                    "cursor-pointer whitespace-normal break-words rounded px-2 py-1.5 text-[12px] leading-snug text-ink-primary hover:bg-action-primary-soft",
                    value === option.value &&
                      "bg-action-primary-soft font-semibold",
                  )}
                  title={option.label}
                >
                  {option.label}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m5 12 4 4 10-10" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

// --- MAIN FILTER COMPONENT ---
export function FilterAndStatsCard({
  filters,
  onChange,
  onApply,
  onClear,
  projects = [],
  employees = [],
  categories = [],
}) {
  const update = (key) => (event) =>
    onChange((current) => ({ ...current, [key]: event.target.value }));

  return (
    <section
      aria-label="Timesheet filters"
      className="relative z-20 flex w-full flex-none flex-nowrap items-end gap-2 overflow-visible rounded-lg border border-line-card bg-surface-card px-3 py-2"
    >
      <Select
        label="Project"
        className="min-w-[140px] flex-1"
        value={filters.project}
        options={projects.map((project) => ({
          value: project.value ?? project.code,
          label: project.label ?? project.name,
        }))}
        placeholder="All Projects"
        onChange={update("project")}
      />

      <Select
        label="Select Employee"
        className="min-w-[140px] flex-1"
        value={filters.employee}
        options={employees.map((employee) => {
          const id = employee.value ?? employee.employee_id ?? employee.id;
          const name =
            employee.label ?? employee.employee_name ?? employee.name;
          return {
            value: id,
            label: name && id ? `${name.trim()} (${id})` : name || id || "",
          };
        })}
        placeholder="Select Employee"
        onChange={update("employee")}
      />

      <Select
        label="Category"
        className="min-w-[140px] flex-1"
        value={filters.category}
        options={categories.map((category) => ({
          value: category.value ?? category.code,
          label: category.label ?? category.name,
        }))}
        placeholder="All Categories"
        onChange={update("category")}
      />

      {/* DATE PICKERS */}
      <WeekdayDatePicker
        onlyWeekday="monday"
        label="From Date"
        placeholder="Select Monday"
        value={filters.startDate || ""}
        onChange={(isoDate) =>
          onChange((current) => ({ ...current, startDate: isoDate }))
        }
        wrapperClassName="min-w-[130px] flex-1"
      />

      <WeekdayDatePicker
        onlyWeekday="sunday"
        label="To Date"
        placeholder="Select Sunday"
        value={filters.endDate || ""}
        onChange={(isoDate) =>
          onChange((current) => ({ ...current, endDate: isoDate }))
        }
        minDate={filters.startDate || undefined}
        wrapperClassName="min-w-[130px] flex-1"
      />

      {/* BUTTONS */}
      <button
        type="button"
        aria-label="Apply filters"
        title="Apply filters"
        className="inline-flex h-[36px] w-[36px] flex-none items-center justify-center rounded bg-action-primary text-ink-on-primary outline-none transition-colors hover:bg-action-primary-hover focus:ring-2 focus:ring-action-primary-ring/40"
        onClick={() =>
          onApply({
            project: filters.project,
            employee: filters.employee,
            category: filters.category,
            startDate: filters.startDate,
            endDate: filters.endDate,
          })
        }
      >
        <CheckIcon />
      </button>

      <button
        type="button"
        aria-label="Clear filters"
        title="Clear filters"
        className="inline-flex h-[36px] w-[36px] flex-none items-center justify-center rounded border border-action-primary bg-surface-card text-action-primary outline-none transition-colors hover:bg-action-primary-soft focus:ring-2 focus:ring-action-primary-ring/40"
        onClick={() => {
          onChange({
            project: "",
            employee: "",
            category: "",
            startDate: "",
            endDate: "",
          });
          onClear();
        }}
      >
        <ClearIcon />
      </button>
    </section>
  );
}

export const TimesheetFilters = FilterAndStatsCard;
