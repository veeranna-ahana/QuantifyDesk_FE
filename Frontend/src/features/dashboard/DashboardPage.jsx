import { PageHeader } from "@/components/layout/PageHeader";

import { DashboardSkeleton } from "./components/DashboardSkeleton";
import { EmployeeUtilization } from "./components/EmployeeUtilization";
import { HealthOverview } from "./components/HealthOverview";
import { ProjectPerformanceTable } from "./components/ProjectPerformanceTable";
import { StatusDistribution } from "./components/StatusDistribution";
import { StatusSummaryCards } from "./components/StatusSummaryCards";
import { useDashboard } from "./hooks/useDashboard";

export default function DashboardPage() {
  const d = useDashboard();
  if (d.loading) return <DashboardSkeleton />;
  const k = d.kpis;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Project Utilization"
        subtitle="Department-wide delivery, utilization and operational health"
      />
      <StatusSummaryCards cards={d.cards} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <HealthOverview rows={d.health} totalProjects={k.totalProjects} />
        <StatusDistribution
          data={d.distribution}
          totalProjects={k.totalProjects}
        />
      </div>
      <ProjectPerformanceTable d={d} />
      <EmployeeUtilization d={d} />
    </div>
  );
}
