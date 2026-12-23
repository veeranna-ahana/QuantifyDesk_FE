// src/lib/date.js

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Formats a date string (YYYY-MM-DD or ISO string) to DD-MMM-YYYY (e.g. 10-Sep-2026).
 * Returns '—' for empty/invalid values.
 */
export function formatDate(dateStr) {
  if (!dateStr) return "—";

  // Fast path for plain YYYY-MM-DD format
  if (typeof dateStr === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split("-");
    const mIdx = parseInt(month, 10) - 1;
    if (mIdx >= 0 && mIdx <= 11) {
      return `${day}-${MONTHS_SHORT[mIdx]}-${year}`;
    }
  }

  // Fallback for full ISO dates or timestamp strings
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;

  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = MONTHS_SHORT[d.getUTCMonth()];
  const year = d.getUTCFullYear();

  return `${day}-${month}-${year}`;
}

/**
 * Formats a date string to D MMM YYYY (for example, 2 Nov 2026).
 * Returns '—' for empty or invalid values.
 */
export function formatDateDDMMMYYYY(dateStr) {
  if (!dateStr) return "—";

  const value = String(dateStr).trim();

  const ddmmyyyy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (ddmmyyyy) {
    const [, day, month, year] = ddmmyyyy;
    if (isValidDateParts(day, month, year)) {
      return `${Number(day)} ${MONTHS_SHORT[Number(month) - 1]} ${year}`;
    }
    return "—";
  }

  const yyyymmdd = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/.exec(value);
  if (yyyymmdd) {
    const [, year, month, day] = yyyymmdd;
    if (isValidDateParts(day, month, year)) {
      return `${Number(day)} ${MONTHS_SHORT[Number(month) - 1]} ${year}`;
    }
  }

  const monthName = /^(\d{1,2})[\s-]+([A-Za-z]{3})[\s-]+(\d{4})$/.exec(value);
  if (monthName) {
    const [, day, month, year] = monthName;
    const normalizedMonth = month.toLowerCase();
    const monthIndex = MONTHS_SHORT.findIndex(
      (name) => name.toLowerCase() === normalizedMonth,
    );
    if (monthIndex >= 0) {
      const normalizedDay = String(day).padStart(2, "0");
      const normalizedMonth = String(monthIndex + 1).padStart(2, "0");
      if (isValidDateParts(normalizedDay, normalizedMonth, year)) {
        return `${Number(day)} ${MONTHS_SHORT[monthIndex]} ${year}`;
      }
    }
  }

  return "—";
}

function isValidDateParts(day, month, year) {
  const dayNumber = Number(day);
  const monthNumber = Number(month);
  const yearNumber = Number(year);
  if (
    !Number.isInteger(dayNumber) ||
    !Number.isInteger(monthNumber) ||
    !Number.isInteger(yearNumber) ||
    monthNumber < 1 ||
    monthNumber > 12 ||
    dayNumber < 1
  ) {
    return false;
  }

  const date = new Date(Date.UTC(yearNumber, monthNumber - 1, dayNumber));
  return (
    date.getUTCFullYear() === yearNumber &&
    date.getUTCMonth() === monthNumber - 1 &&
    date.getUTCDate() === dayNumber
  );
}
