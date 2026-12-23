import { cva } from "class-variance-authority";

import { cn } from "@/lib/cn";

const valueStyles = cva("font-semibold leading-tight", {
  variants: {
    tone: {
      default: "text-ink-primary",
      brand: "text-action-primary",
      success: "text-badge-success-ink",
      warning: "text-badge-warning-ink",
      danger: "text-badge-danger-ink",
      info: "text-badge-info-ink",
    },
    size: { md: "text-lg whitespace-nowrap", lg: "text-2xl" },
  },
  defaultVariants: { tone: "default", size: "lg" },
});

// Tile colors when `filled` tints the whole card with a danger / warning / success tone
const FILLED = {
  danger: {
    card: "bg-badge-danger-bg border-l-badge-danger-ink",
    text: "text-badge-danger-ink",
  },
  warning: {
    card: "bg-badge-warning-bg border-l-badge-warning-ink",
    text: "text-badge-warning-ink",
  },
  success: {
    card: "bg-badge-success-bg border-l-badge-success-ink",
    text: "text-badge-success-ink",
  },
};

// Metric tile: value + label (+ caption, icon); `centered` centres text, `filled` tints the tile with its tone
export function StatCard({
  label,
  value,
  caption,
  tone,
  size,
  icon,
  centered = false,
  filled = false,
  className,
}) {
  const fill = filled ? FILLED[tone] : null;
  return (
    <div
      className={cn(
        "flex min-w-0 items-start justify-between gap-2 rounded-chip border border-l-[3px] bg-surface-card p-3 shadow-header",
        tone === "danger"
          ? "border-line-card border-l-badge-danger-ink"
          : "border-line-card",
        fill?.card,
        centered && "items-center justify-center text-center",
        className,
      )}
    >
      <div
        className={cn(
          "flex min-w-0 flex-col gap-0.5",
          centered && "items-center",
        )}
      >
        <span
          className={cn(
            "order-2 truncate text-xs",
            fill ? fill.text : "text-ink-secondary",
          )}
        >
          {label}
        </span>
        <span className={cn(valueStyles({ tone, size }), "order-1")}>
          {value}
        </span>
        {caption && (
          <span
            className={cn(
              "order-3 text-[11px]",
              fill ? `font-semibold ${fill.text}` : "text-ink-muted",
            )}
          >
            {caption}
          </span>
        )}
      </div>
      {icon && (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-chip bg-badge-brand-bg text-action-primary">
          {icon}
        </span>
      )}
    </div>
  );
}
