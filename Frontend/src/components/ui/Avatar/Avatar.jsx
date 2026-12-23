import { cva } from "class-variance-authority";
import { User } from "lucide-react";

import { cn } from "@/lib/cn";

const avatarStyles = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full bg-action-primary font-semibold text-ink-on-primary",
  {
    variants: {
      size: {
        sm: "h-6 w-6 text-[10px]",
        md: "h-7 w-7 text-xs",
        lg: "h-9 w-9 text-sm",
      },
    },
    defaultVariants: { size: "md" },
  },
);

// Teams-style palette: mid-dark tones that all keep white initials readable (≥4.5:1 contrast)
const AVATAR_COLORS = [
  "#7C3AED",
  "#2563EB",
  "#0F766E",
  "#C2410C",
  "#BE185D",
  "#4F46E5",
  "#15803D",
  "#B45309",
  "#0E7490",
  "#A21CAF",
  "#E11D48",
  "#475569",
];

// Same key always gets the same color; colors repeat once the palette runs out
function avatarColor(key) {
  let hash = 0;
  for (const ch of String(key)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

// Initials when `name` is given, otherwise a person icon; `colorKey` (e.g. emp_id) picks a palette color
export function Avatar({ name, size, colorKey, className }) {
  const initials = name
    ? name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "";
  return (
    <span
      className={cn(avatarStyles({ size }), className)}
      style={
        colorKey != null
          ? { backgroundColor: avatarColor(colorKey) }
          : undefined
      }
      aria-hidden="true"
    >
      {initials || <User className="h-3.5 w-3.5" strokeWidth={2.2} />}
    </span>
  );
}
