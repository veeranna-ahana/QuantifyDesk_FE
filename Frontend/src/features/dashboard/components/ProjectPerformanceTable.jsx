import { ArrowRight, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Select } from "@/components/ui/Select";
import { DataTable } from "@/components/ui/Table";
import { STATUS_FILTER_OPTIONS } from "@/lib/projectStatus";
import { ProjectStatusBadge } from "@/features/projects/components/ProjectStatusBadge";

import { PROJECT_RISK_FILTERS } from "../mock/mockDashboard";

const RISK_VARIANT = {
  Low: "success",
  Medium: "warning",
  High: "danger",
  Critical: "danger",
};
const barTone = (pct) =>
  pct >= 80 ? "success" : pct >= 50 ? "warning" : "danger";

export function ProjectPerformanceTable({ d }) {
  const navigate = useNavigate();
  const columns = [
    {
      key: "name",
      label: "Project",
      width: "w-[20%]",
      className: "font-medium",
    },
    {
      key: "code",
      label: "Code",
      width: "w-[15%]",
      className: "text-ink-secondary",
    },
    { key: "tasks", label: "Tasks", width: "w-[7%]" },
    {
      key: "completion",
      label: "Completion",
      width: "w-[17%]",
      render: (p) => (
        <div className="flex items-center gap-2">
          <ProgressBar
            value={p.completion}
            tone={barTone(p.completion)}
            className="w-24"
          />
          <span className="text-xs font-semibold">{p.completion}%</span>
        </div>
      ),
    },
    {
      key: "risk",
      width: "w-[8%]",
      label: "Risk",
      // Risk stays null until PMS ships risk_category
      render: (p) =>
        p.risk ? (
          <Badge
            variant={RISK_VARIANT[p.risk] ?? "neutral"}
            shape="pill"
            size="sm"
          >
            {p.risk}
          </Badge>
        ) : (
          <span className="text-ink-muted">—</span>
        ),
    },
    {
      key: "status",
      width: "w-[23%]",
      label: "Status",
      render: (p) => (
        <ProjectStatusBadge
          status={p.status}
          subStatus={p.subStatus}
          size="sm"
        />
      ),
    },
    {
      key: "action",
      width: "w-[10%]",
      label: "Action",
      render: (p) => (
        // Fills with the All Projects blue on hover, like the summary cards
        <button
          type="button"
          onClick={() => navigate(`/projects/${p.id}?tab=Project Overview`)}
          className="group inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-ink-primary transition-colors duration-300 hover:bg-[color:var(--color-status-all)] hover:text-white"
        >
          View
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      ),
    },
  ];
  const rows = d.projects;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-card p-3">
        <h2 className="text-sm font-semibold text-ink-primary">
          Project Delivery Performance
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            aria-label="Search project"
            placeholder="Search project…"
            leadingIcon={<Search className="h-4 w-4" />}
            value={d.projectSearch}
            onChange={(e) => d.setProjectSearch(e.target.value)}
            onClear={() => d.setProjectSearch("")}
            size="md"
            wrapperClassName="w-72"
          />
          <Select
            aria-label="Status"
            size="md"
            options={STATUS_FILTER_OPTIONS}
            value={d.statusFilter}
            onChange={(e) => d.setStatusFilter(e.target.value)}
            wrapperClassName="w-52"
          />
          <Select
            aria-label="Risk"
            size="md"
            options={PROJECT_RISK_FILTERS}
            value={d.riskFilter}
            onChange={(e) => d.setRiskFilter(e.target.value)}
            wrapperClassName="w-32"
          />
        </div>
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        emptyMessage="No projects match your filters."
        // Fixed column widths plus a minimum table width so the status chip never overlaps
        className="min-w-[1000px]"
        wrapperClassName="max-h-[55vh] overflow-y-auto"
      />
    </Card>
  );
}
