import { Card } from "@/components/ui/Card";
import {
  MAIN_STATUS_LIST,
  STATUS_THEME,
  SUB_STATUS,
  statusColor,
} from "@/lib/projectStatus";

export function CardHeading({ title, count }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-sm font-semibold text-ink-primary">{title}</h2>
      <span className="text-xs text-ink-muted">{count}</span>
    </div>
  );
}

// Same look as ProgressBar, with a status color instead of a tone
function Bar({ value, color }) {
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 w-full overflow-hidden rounded-full bg-badge-neutral-line"
    >
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${value}%`, backgroundColor: color }}
      />
    </div>
  );
}

function MainStatusHeading({ status, total }) {
  const color = STATUS_THEME[status].color;
  return (
    <div className="flex items-center justify-between text-sm font-semibold text-ink-primary">
      <span className="flex items-center gap-2">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
        {status}
      </span>
      <span style={{ color }}>{total}</span>
    </div>
  );
}

function HealthRow({ row, totalProjects }) {
  const barColor = statusColor(row.status, row.subStatus);
  // Delayed counts match their bar; lighter on-time shades use the main color for readability
  const countColor =
    row.subStatus === SUB_STATUS.DELAYED
      ? barColor
      : STATUS_THEME[row.status].color;
  return (
    <div className="ml-4 flex flex-col gap-1">
      <div className="flex items-center justify-between text-[13px]">
        <span className="text-ink-secondary">{row.label}</span>
        <span className="font-semibold" style={{ color: countColor }}>
          {row.count}
        </span>
      </div>
      <Bar
        value={totalProjects ? (row.count / totalProjects) * 100 : 0}
        color={barColor}
      />
    </div>
  );
}

// Main statuses as headings with their sub status rows beneath
export function HealthOverview({ rows, totalProjects }) {
  const groups = MAIN_STATUS_LIST.map((status) => {
    const items = rows.filter((r) => r.status === status);
    return { status, items, total: items.reduce((sum, r) => sum + r.count, 0) };
  });

  return (
    <Card className="flex flex-col gap-3 p-4">
      <CardHeading
        title="Project Health Overview"
        count={`${totalProjects} Projects`}
      />
      <div className="flex flex-col divide-y divide-line-card">
        {groups.map((g) => {
          const single = g.items.length === 1 && !g.items[0].subStatus;
          return (
            <div
              key={g.status}
              className="flex flex-col gap-2 py-2.5 first:pt-0 last:pb-0"
            >
              <MainStatusHeading status={g.status} total={g.total} />
              {single ? (
                <Bar
                  value={totalProjects ? (g.total / totalProjects) * 100 : 0}
                  color={statusColor(g.status)}
                />
              ) : (
                g.items.map((r) => (
                  <HealthRow
                    key={r.key}
                    row={r}
                    totalProjects={totalProjects}
                  />
                ))
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
