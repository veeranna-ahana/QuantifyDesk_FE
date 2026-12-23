import { useEffect, useMemo, useState } from "react";

import api from "@/api/axios";
import {
  STATUS_FILTER_ALL,
  matchesStatusFilter,
  statusColor,
} from "@/lib/projectStatus";

const initialsOf = (name) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
const has = (value, q) => String(value).toLowerCase().includes(q.toLowerCase());

// Donut legend names per health bucket key (see helpers/projectHealth.js HEALTH_BUCKETS)
const BUCKET_NAME = {
  in_progress_on_time: "In Progress · On Time",
  in_progress_delayed: "In Progress · Delayed",
  on_hold: "On Hold",
  completed_on_time: "On-Time Completion",
  completed_delayed: "Delayed Completion",
};

const EMPTY_CARDS = {
  all_projects: 0,
  in_progress: { total: 0, on_time: 0, delayed: 0 },
  on_hold: { total: 0 },
  completed: { total: 0, on_time: 0, delayed: 0 },
};

// Dashboard data from GET /api/import-project/dashboard/overview plus employee utilization endpoints
export function useDashboard() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [employeeRows, setEmployeeRows] = useState([]);
  const [employeeDetails, setEmployeeDetails] = useState({});
  const [roleOptions, setRoleOptions] = useState(["All Roles"]);

  const [projectSearch, setProjectSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(STATUS_FILTER_ALL);
  const [riskFilter, setRiskFilter] = useState("All Risk");

  const [employeeSearch, setEmployeeSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    api
      .get("/api/import-project/dashboard/overview")
      .then((res) => setOverview(res.data))
      .catch((err) =>
        setError(
          err.response?.data?.message || "Failed to load dashboard data.",
        ),
      )
      .finally(() => setLoading(false));
    api
      .get("/api/import-project/dashboard/all-employees")
      .then((res) => setEmployeeRows(res.data?.employees || []))
      .catch(() => setEmployeeRows([]));
    api
      .get("/api/import-project/roles")
      .then((res) => setRoleOptions(["All Roles", ...(res.data?.roles || [])]))
      .catch(() => setRoleOptions(["All Roles"]));
  }, []);

  // Fetch drill-down in an effect, not inside a state updater
  useEffect(() => {
    if (expandedId) fetchEmployeeDetail(expandedId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expandedId]);

  const fetchEmployeeDetail = (empId) => {
    if (employeeDetails[empId]) return;
    setEmployeeDetails((prev) => ({ ...prev, [empId]: { loading: true } }));
    api
      .get(`/api/import-project/dashboard/employee/${empId}`)
      .then((res) => {
        const data = res.data;
        const kpis = [
          {
            label: "TOTAL ALLOCATED PROJECTS",
            value: String(data.total_projects ?? 0),
            sub: "Active assignments",
          },
          {
            label: "ASSIGNED DAYS",
            value: `${data.totals?.total_assigned_days ?? 0}d`,
            sub: "Effort + buffer days",
          },
          {
            label: "ASSIGNED HOURS",
            value: `${data.totals?.total_assigned_hours ?? 0}h`,
            sub: "From effort estimate",
          },
          {
            label: "LOGGED HOURS",
            value: `${data.totals?.total_logged_hours ?? 0}h`,
            sub: "From timesheet",
          },
        ];
        const matrix = (data.projects || []).map((p) => {
          const pct = p.total_tasks_in_project
            ? Math.round((p.completed_tasks / p.total_tasks_in_project) * 100)
            : 0;
          return {
            code: p.project_code || "—",
            roles: p.roles && p.roles.length ? p.roles : p.role ? [p.role] : [],
            role: p.role || null,
            meta: `${p.assigned_task_count} tasks`,
            name: p.project_title || p.description || p.project_code || "—",
            pct,
            statusText: `${p.completed_tasks}/${p.total_tasks_in_project || 0} tasks completed`,
            stats: [
              { label: "COMPLETED", value: p.completed_tasks, tone: "success" },
              { label: "PENDING", value: p.pending_tasks, tone: "warning" },
              {
                label: "ALLOCATED",
                value: `${p.assigned_hours}h`,
                tone: "brand",
              },
              {
                label: "LOGGED",
                value: `${p.logged_hours}h`,
                tone: p.logged_hours > p.assigned_hours ? "danger" : "success",
              },
            ],
          };
        });
        setEmployeeDetails((prev) => ({ ...prev, [empId]: { kpis, matrix } }));
      })
      .catch((err) => {
        const message =
          err.response?.data?.message ||
          err.message ||
          "Failed to load employee details.";
        console.error(`Employee detail fetch failed for ${empId}:`, message);
        setEmployeeDetails((prev) => ({
          ...prev,
          [empId]: { error: message },
        }));
      });
  };

  const rawCards = { ...EMPTY_CARDS, ...(overview?.cards || {}) };
  const cards = {
    allProjects: rawCards.all_projects ?? 0,
    inProgress: {
      total: rawCards.in_progress?.total ?? 0,
      onTime: rawCards.in_progress?.on_time ?? 0,
      delayed: rawCards.in_progress?.delayed ?? 0,
    },
    onHold: { total: rawCards.on_hold?.total ?? 0 },
    completed: {
      total: rawCards.completed?.total ?? 0,
      onTime: rawCards.completed?.on_time ?? 0,
      delayed: rawCards.completed?.delayed ?? 0,
    },
  };
  const kpis = { totalProjects: cards.allProjects };

  const health = useMemo(
    () =>
      (overview?.health_overview?.buckets || []).map((b) => ({
        key: b.key,
        status: b.status,
        subStatus: b.sub_status,
        label: b.label,
        count: b.count,
      })),
    [overview],
  );

  const distribution = useMemo(
    () =>
      (overview?.status_distribution?.buckets || []).map((b) => ({
        name: BUCKET_NAME[b.key] ?? b.label,
        value: b.percentage,
        count: b.count,
        color: statusColor(b.status, b.sub_status),
      })),
    [overview],
  );

  const allProjects = useMemo(
    () =>
      (overview?.delivery_performance || []).map((p) => ({
        id: p.project_info_id,
        name: p.project_title || `PMS Project ${p.project_id}`,
        code: p.project_code || "—",
        tasks: p.task_count ?? 0,
        completion: p.completion_percentage,
        risk: p.risk,
        status: p.status,
        subStatus: p.sub_status,
      })),
    [overview],
  );

  const projects = useMemo(
    () =>
      allProjects.filter(
        (p) =>
          (!projectSearch ||
            has(p.name, projectSearch) ||
            has(p.code, projectSearch)) &&
          matchesStatusFilter(p, statusFilter) &&
          (riskFilter === "All Risk" || p.risk === riskFilter),
      ),
    [allProjects, projectSearch, statusFilter, riskFilter],
  );

  const employees = useMemo(() => {
    const base = employeeRows.map((u) => {
      const assignedHours = Number(u.total_assigned_hours) || 0;
      const loggedHours = Number(u.total_logged_hours) || 0;
      // Every distinct role across the employee's projects, so the Role filter matches any of them
      const roles = [
        ...new Set(
          (u.projects || []).flatMap((p) =>
            p.roles && p.roles.length ? p.roles : p.role ? [p.role] : [],
          ),
        ),
      ];
      const role = roles[0] || null;
      return {
        id: u.emp_id,
        name: u.emp_name || u.emp_id,
        initials: initialsOf(u.emp_name || u.emp_id),
        role,
        roles,
        projects: (u.projects || [])
          .map((p) => p.project_title || p.project_code)
          .filter(Boolean),
        days: `${u.total_assigned_days ?? 0} effort days`,
        window: "",
        windowPct: undefined,
        utilPct:
          assignedHours > 0
            ? Math.round((loggedHours / assignedHours) * 100)
            : 0,
        ...employeeDetails[u.emp_id],
      };
    });
    return base.filter(
      (e) =>
        (!employeeSearch ||
          has(e.name, employeeSearch) ||
          has(e.id, employeeSearch)) &&
        (roleFilter === "All Roles" || e.roles.includes(roleFilter)),
    );
  }, [employeeRows, employeeDetails, employeeSearch, roleFilter]);

  const toggleExpanded = (id) =>
    setExpandedId((prev) => (prev === id ? null : id));

  return {
    loading,
    error,
    cards,
    kpis,
    health,
    distribution,
    projects,
    projectSearch,
    setProjectSearch,
    statusFilter,
    setStatusFilter,
    riskFilter,
    setRiskFilter,
    employees,
    employeeSearch,
    setEmployeeSearch,
    roleFilter,
    setRoleFilter,
    roleOptions,
    expandedId,
    toggleExpanded,
  };
}
