import { useEffect, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { format, parse, isValid } from "date-fns";

const WEEKDAY_INDEX = { sunday: 0, monday: 1 };

function toISODate(d) {
  return d ? format(d, "yyyy-MM-dd") : "";
}

export function WeekdayDatePicker({
  onlyWeekday,
  value,
  onChange,
  label,
  placeholder,
  wrapperClassName = "",
  align = "left",
}) {
  const targetDay = WEEKDAY_INDEX[onlyWeekday];
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const selected = value ? parse(value, "yyyy-MM-dd", new Date()) : undefined;
  const selectedValid = selected && isValid(selected) ? selected : undefined;

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  return (
    <div ref={rootRef} className={`relative flex flex-col ${wrapperClassName}`}>
      {label && (
        <label className="mb-1 text-[11px] font-medium text-ink-muted">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-full items-center justify-between rounded-md border border-line-input bg-surface px-2.5 text-left text-sm text-ink-primary hover:border-action-primary focus:outline-none focus:ring-2 focus:ring-action-primary/30"
      >
        <span className={value ? "" : "text-ink-muted"}>
          {value || placeholder || "Pick a date"}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      </button>

      {open && (
        <div
          className={`absolute top-full z-[999] mt-1 rounded-md border border-line-input bg-white shadow-xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
          style={{ padding: "12px" }}
        >
          <style>{`
            /* Force dimensions */
            .compact-calendar .rdp {
              margin: 0 !important;
            }
            .compact-calendar .rdp-day {
              font-size: 12px !important;
              color: #1e293b !important;
              outline: none !important; /* Removes the blue ring focus */
            }
            /* Force the selected state to purple */
            .compact-calendar .rdp-day_selected,
            .compact-calendar .rdp-day_selected:focus,
            .compact-calendar .rdp-day_selected:hover {
              background-color: #7C5CFC !important;
              color: #ffffff !important;
              font-weight: 600 !important;
              border: none !important;
              outline: none !important;
            }
            /* Force the hover state */
            .compact-calendar .rdp-day:hover:not(.rdp-day_selected) {
              background-color: #F3F0FF !important;
              color: #7C5CFC !important;
            }
            /* Disabled days */
            .compact-calendar .rdp-day_disabled {
              color: #cbd5e1 !important;
              opacity: 0.5 !important;
            }
            /* Header text */
            .compact-calendar .rdp-head_cell {
              font-size: 11px !important;
              color: #64748b !important;
            }
            /* Title (Month/Year) */
            .compact-calendar .rdp-caption_label {
              font-size: 14px !important;
              color: #0f172a !important;
            }
          `}</style>
          
          <div className="compact-calendar">
            <DayPicker
              mode="single"
              selected={selectedValid}
              defaultMonth={selectedValid}
              disabled={(date) => date.getDay() !== targetDay}
              onSelect={(d) => {
                if (!d) return;
                onChange(toISODate(d));
                setOpen(false);
              }}
              showOutsideDays
              /* THIS IS THE FIX: Inline CSS variables override everything */
              style={{
                "--rdp-accent-color": "#7C5CFC",
                "--rdp-background-color": "#F3F0FF",
                "--rdp-cell-size": "28px",
                "--rdp-outside-opacity": "0.3",
                "--rdp-selected-border": "none",
                "--rdp-day-height": "28px",
                "--rdp-day-width": "28px",
              }}
              styles={{
                caption: { padding: "0 0 8px 0" },
                head: { margin: "4px 0" },
                table: { margin: "0", borderCollapse: "collapse" },
                day: { margin: "1px" },
              }}
            />
          </div>
          
          <div className="mt-2 border-t border-line-input px-1 pt-2 text-[10px] text-ink-muted text-center">
            {onlyWeekday === "monday"
              ? "Only Mondays can be selected."
              : "Only Sundays can be selected."}
          </div>
        </div>
      )}
    </div>
  );
}