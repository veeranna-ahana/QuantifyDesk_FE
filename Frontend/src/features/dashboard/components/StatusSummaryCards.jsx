import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  MAIN_STATUS,
  STATUS_THEME,
  SUB_STATUS,
  projectsUrl,
  statusChipStyle,
  statusColor,
} from "@/lib/projectStatus";

function SubStatusCount({ status, subStatus, count }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-semibold"
      style={statusChipStyle(status)}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: statusColor(status, subStatus) }}
        aria-hidden="true"
      />
      {subStatus}
      <span className="font-bold">{count}</span>
    </span>
  );
}

function SummaryCard({ item, onNavigate }) {
  const theme = STATUS_THEME[item.status ?? "all"];
  return (
    <button
      type="button"
      onClick={() => onNavigate(item.to)}
      aria-label={`View ${item.label} projects`}
      style={{
        "--accent": theme.color,
        "--accent-soft": theme.soft,
        "--card-shadow": `0 14px 28px -12px color-mix(in srgb, ${theme.color} 45%, transparent)`,
      }}
      className="group flex min-w-0 flex-col gap-2 rounded-2xl border border-line-card bg-surface-card p-4 text-left shadow-header transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--card-shadow)] motion-reduce:transform-none"
    >
      <span className="flex w-full min-w-0 items-start justify-between gap-2">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span
            className="text-2xl font-bold leading-tight"
            style={{ color: theme.color }}
          >
            {item.value}
          </span>
          <span className="truncate text-sm font-bold text-ink-primary">
            {item.label}
          </span>
          <span className="text-[11px] text-ink-muted">{item.caption}</span>
        </span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[color:var(--accent-soft)] text-[color:var(--accent)] transition-colors duration-300 group-hover:bg-[color:var(--accent)] group-hover:text-white">
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </span>
      {item.breakdown && (
        <span className="flex flex-wrap gap-1.5">
          {item.breakdown.map((b) => (
            <SubStatusCount
              key={b.subStatus}
              status={item.status}
              subStatus={b.subStatus}
              count={b.count}
            />
          ))}
        </span>
      )}
    </button>
  );
}

export function StatusSummaryCards({ cards }) {
  const navigate = useNavigate();
  const items = [
    {
      key: "all",
      label: "All Projects",
      caption: "Total projects",
      value: cards.allProjects,
      to: projectsUrl(),
    },
    {
      key: "in-progress",
      status: MAIN_STATUS.IN_PROGRESS,
      label: "In Progress",
      caption: "Active delivery",
      value: cards.inProgress.total,
      to: projectsUrl(MAIN_STATUS.IN_PROGRESS),
      breakdown: [
        { subStatus: SUB_STATUS.ON_TIME, count: cards.inProgress.onTime },
        { subStatus: SUB_STATUS.DELAYED, count: cards.inProgress.delayed },
      ],
    },
    {
      key: "on-hold",
      status: MAIN_STATUS.ON_HOLD,
      label: "On Hold",
      caption: "Paused projects",
      value: cards.onHold.total,
      to: projectsUrl(MAIN_STATUS.ON_HOLD),
    },
    {
      key: "completed",
      status: MAIN_STATUS.COMPLETED,
      label: "Completed",
      caption: "Delivered projects",
      value: cards.completed.total,
      to: projectsUrl(MAIN_STATUS.COMPLETED),
      breakdown: [
        { subStatus: SUB_STATUS.ON_TIME, count: cards.completed.onTime },
        { subStatus: SUB_STATUS.DELAYED, count: cards.completed.delayed },
      ],
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => (
        <SummaryCard key={item.key} item={item} onNavigate={navigate} />
      ))}
    </div>
  );
}
