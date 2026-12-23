import { Badge } from "@/components/ui/Badge";
import { statusChipStyle } from "@/lib/projectStatus";

// Single chip with main and sub status, e.g. "Completed / Delayed", in the shared status colors
export function ProjectStatusBadge({
  status,
  subStatus,
  size = "md",
  shape,
  dot,
  className,
}) {
  if (!status) return <span className="text-ink-muted">—</span>;
  const label = subStatus ? `${status} / ${subStatus}` : status;
  return (
    <Badge
      size={size}
      shape={shape}
      dot={dot}
      className={className}
      style={statusChipStyle(status)}
    >
      {label}
    </Badge>
  );
}
