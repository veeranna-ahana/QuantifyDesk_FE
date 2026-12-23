// Project status vocabulary shared by the Dashboard and Projects pages (mirrors helpers/projectHealth.js)
export const MAIN_STATUS = {
  IN_PROGRESS: "In Progress",
  ON_HOLD: "On Hold",
  COMPLETED: "Completed",
};

export const SUB_STATUS = {
  ON_TIME: "On Time",
  DELAYED: "Delayed",
};

export const MAIN_STATUS_LIST = [
  MAIN_STATUS.IN_PROGRESS,
  MAIN_STATUS.ON_HOLD,
  MAIN_STATUS.COMPLETED,
];

export const SUB_STATUS_LIST = [SUB_STATUS.ON_TIME, SUB_STATUS.DELAYED];

export const hasSubStatus = (status) =>
  status === MAIN_STATUS.IN_PROGRESS || status === MAIN_STATUS.COMPLETED;

// Display label for a sub status; Completed uses "On-Time Completion" / "Delayed Completion"
export function subStatusLabel(status, subStatus) {
  if (!subStatus) return "";
  if (status !== MAIN_STATUS.COMPLETED) return subStatus;
  return subStatus === SUB_STATUS.DELAYED
    ? "Delayed Completion"
    : "On-Time Completion";
}

export const toSlug = (value) =>
  String(value).toLowerCase().replace(/\s+/g, "-");

export const fromSlug = (slug, list) =>
  list.find((value) => toSlug(value) === slug) ?? null;

// URL for the Projects page pre-filtered by main status
export const projectsUrl = (status) =>
  status ? `/projects?status=${toSlug(status)}` : "/projects";

// Select options for main + sub status filters, encoded as "Main" or "Main|Sub"
export const STATUS_FILTER_ALL = "all";

export const STATUS_FILTER_OPTIONS = [
  { value: STATUS_FILTER_ALL, label: "All Status" },
  ...MAIN_STATUS_LIST.map((status) => ({ value: status, label: status })),
];

export function matchesStatusFilter(project, filterValue) {
  if (!filterValue || filterValue === STATUS_FILTER_ALL) return true;
  const [status, subStatus] = filterValue.split("|");
  return (
    project.status === status && (!subStatus || project.subStatus === subStatus)
  );
}

const v = (name) => `var(--color-status-${name})`;

// One palette for every project-status visual: main color, soft background, border and sub status shades
export const STATUS_THEME = {
  all: { color: v("all"), soft: v("all-soft"), line: v("all-line") },
  [MAIN_STATUS.IN_PROGRESS]: {
    color: v("progress"),
    soft: v("progress-soft"),
    line: v("progress-line"),
    ink: v("progress-ink"),
    [SUB_STATUS.ON_TIME]: v("progress-light"),
    [SUB_STATUS.DELAYED]: v("delayed"),
  },
  [MAIN_STATUS.ON_HOLD]: {
    color: v("hold"),
    soft: v("hold-soft"),
    line: v("hold-line"),
    bar: v("hold-light"),
  },
  [MAIN_STATUS.COMPLETED]: {
    color: v("done"),
    soft: v("done-soft"),
    line: v("done-line"),
    ink: v("done-ink"),
    [SUB_STATUS.ON_TIME]: v("done-light"),
    [SUB_STATUS.DELAYED]: v("done-deep"),
  },
};

export const STATUS_TRACK = v("track");

// Chip style for a status: soft background, ink text, 12px radius
export function statusChipStyle(status) {
  const theme = STATUS_THEME[status];
  if (!theme) return undefined;
  return {
    backgroundColor: theme.soft,
    borderColor: theme.line,
    color: theme.ink ?? theme.color,
    borderRadius: "var(--color-status-chip-radius)",
  };
}

// Color for a main status, or for its sub status shade when one is given
export function statusColor(status, subStatus) {
  const theme = STATUS_THEME[status];
  if (!theme) return v("hold");
  if (subStatus) return theme[subStatus] ?? theme.color;
  return theme.bar ?? theme.color;
}
