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
  minDate, // ISO string "yyyy-MM-dd" — dates before this are disabled
}) {
  const targetDay = WEEKDAY_INDEX[onlyWeekday];
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const selected = value ? parse(value, "yyyy-MM-dd", new Date()) : undefined;

  const selectedValid = selected && isValid(selected) ? selected : undefined;

  const minDateObj = minDate
    ? parse(minDate, "yyyy-MM-dd", new Date())
    : undefined;

  const minDateValid =
    minDateObj && isValid(minDateObj) ? minDateObj : undefined;

  // Keep the calendar opening on a sensible month
  const defaultMonth = selectedValid || minDateValid;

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
        <label className="mb-0.5 whitespace-nowrap text-[12px] font-semibold leading-[14px] text-ink-secondary">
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
          className={`compact-calendar absolute top-full z-[999] mt-1 rounded-md border border-line-input bg-white shadow-xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
          style={{ padding: "10px" }}
        >
          <style>{`
.compact-calendar .rdp-root {
  --rdp-day-height: 30px;
  --rdp-day-width: 30px;
  --rdp-weekday-padding: 0;
  --rdp-weekday-opacity: 1;
  font-size: 12px !important;
  margin: 0 !important;
  padding: 0 !important;
}

.compact-calendar .rdp-months,
.compact-calendar .rdp-month {
  margin: 0 !important;
  padding: 0 !important;
}

.compact-calendar .rdp-month_caption {
  height: 30px !important;
  min-height: 30px !important;
  margin: 0 0 4px !important;
  padding: 0 !important;
  position: relative !important;
}

.compact-calendar .rdp-caption_label {
  font-size: 14px !important;
  font-weight: 600 !important;
  color: #0f172a !important;
}

.compact-calendar .rdp-weekdays {
  height: 25px !important;
}

.compact-calendar .rdp-weekday {
  height: 25px !important;
  padding: 0 !important;
  font-size: 11px !important;
  line-height: 25px !important;
  color: #64748b !important;
}

.compact-calendar .rdp-month_grid {
  border-collapse: collapse !important;
  margin: 0 !important;
}

.compact-calendar .rdp-weeks {
  margin: 0 !important;
}

.compact-calendar .rdp-week {
  height: 30px !important;
}

.compact-calendar .rdp-day {
  width: 30px !important;
  height: 30px !important;
  padding: 0 !important;
}

.compact-calendar .rdp-day_button {
  width: 28px !important;
  height: 28px !important;
  min-width: 28px !important;
  min-height: 28px !important;
  padding: 0 !important;
  margin: 0 auto !important;
  font-size: 12px !important;
  border-radius: 6px !important;
}

.compact-calendar .rdp-selected .rdp-day_button {
  background: #7C5CFC !important;
  color: white !important;
  border: none !important;
  font-weight: 600 !important;
}

.compact-calendar .rdp-disabled {
  opacity: 0.4 !important;
}

.compact-calendar .rdp-outside {
  opacity: 0.25 !important;
}

.compact-calendar .rdp-button_previous,
.compact-calendar .rdp-button_next {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 26px !important;
  height: 26px !important;
  padding: 0 !important;
  cursor: pointer !important;
  pointer-events: auto !important;
  position: relative !important;
  z-index: 5 !important;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
}

.compact-calendar .rdp-button_previous:hover,
.compact-calendar .rdp-button_next:hover {
  background: #F3F0FF !important;
  border-radius: 5px !important;
}

.compact-calendar .rdp-button_previous:focus,
.compact-calendar .rdp-button_next:focus {
  outline: none !important;
  box-shadow: none !important;
}

.compact-calendar .rdp-chevron {
  width: 14px !important;
  height: 14px !important;
  color: #7458F5 !important;
  fill: none !important;
  stroke: currentColor !important;
}

.compact-calendar .rdp-nav {
  position: absolute !important;
  top: 0 !important;
  right: 0 !important;
  display: flex !important;
  gap: 4px !important;
  align-items: center !important;
}
          `}</style>

          <DayPicker
            mode="single"
            selected={selectedValid}
            defaultMonth={defaultMonth}
            disabled={(date) => {
              // Disable all days except the allowed weekday
              if (date.getDay() !== targetDay) return true;
              // Disable dates before the min date (from-date)
              if (minDateValid) {
                const d = new Date(
                  date.getFullYear(),
                  date.getMonth(),
                  date.getDate(),
                );
                const min = new Date(
                  minDateValid.getFullYear(),
                  minDateValid.getMonth(),
                  minDateValid.getDate(),
                );
                if (d < min) return true;
              }
              return false;
            }}
            onSelect={(d) => {
              if (!d) return;
              onChange(toISODate(d));
              setOpen(false);
            }}
            showOutsideDays
            captionLayout="label"
            style={{
              "--rdp-accent-color": "#7C5CFC",
              "--rdp-accent-background-color": "#F3F0FF",
              "--rdp-day-height": "30px",
              "--rdp-day-width": "30px",
              "--rdp-weekday-padding": "0px",
            }}
          />

          <div className="mt-1 border-t border-line-input px-1 pt-1 text-[9px] text-ink-muted text-center">
            {onlyWeekday === "monday"
              ? "Only Mondays can be selected."
              : "Only Sundays can be selected."}
          </div>
        </div>
      )}
    </div>
  );
}
