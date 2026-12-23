// Maps the /pms-sync response into the shapes the wizard's forms and Task Info expect

const pad2 = (n) => String(n).padStart(2, "0");

// Formats a PMS ISO timestamp as DD/MM/YYYY in IST
export function formatPmsDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const ist = new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
  return `${pad2(ist.getUTCDate())}/${pad2(ist.getUTCMonth() + 1)}/${ist.getUTCFullYear()}`;
}

/** Task status strings vary in casing/wording — normalize to the 3 buckets the Task Info UI expects. */
export function normalizeStatus(raw) {
  const s = String(raw || "").toLowerCase();
  if (s.includes("progress")) return "In Progress";
  if (s.includes("complete") || s.includes("done")) return "Completed";
  if (s.includes("hold")) return "On Hold";
  return "Not Started";
}

// Maps known project statuses; anything else (e.g. INACTIVE) is shown Title Cased
export function normalizeProjectStatus(raw) {
  if (!raw) return "";
  const s = String(raw).toLowerCase();
  if (s.includes("progress")) return "In Progress";
  if (s.includes("complete") || s.includes("done")) return "Completed";
  if (s.includes("hold")) return "On Hold";
  if (s === "not started" || s === "not_started") return "Not Started";
  return String(raw)
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// projectDetails -> the flat PMS-owned fields ProjectInfoForm's `values` expects
export function mapProjectDetailsToPmsFields(projectDetails) {
  if (!projectDetails) return {};
  return {
    projectName:
      projectDetails.project_title ||
      projectDetails.project_name ||
      projectDetails.title ||
      "",
    customer: projectDetails.customer_name || projectDetails.customer || "",
    presaleId: projectDetails.presales_id || projectDetails.presale_id || "",
    startDate: formatPmsDate(
      projectDetails.planned_start_date || projectDetails.start_date,
    ),
    endDate: formatPmsDate(
      projectDetails.planned_end_date || projectDetails.end_date,
    ),
    description: projectDetails.description || "",
    status: normalizeProjectStatus(projectDetails.status),
  };
}

/** milestoneDetails + tasksDetails -> the milestone/task tree useTaskInfo expects (same shape MOCK_MILESTONES used). */
export function mapPmsToMilestones(milestoneDetails = [], tasksDetails = []) {
  const safeMilestones = milestoneDetails || [];
  const safeTasks = tasksDetails || [];

  const tasksByMilestoneId = new Map();
  for (const t of safeTasks) {
    const key = String(t.project_milestone_id ?? "");
    if (!tasksByMilestoneId.has(key)) tasksByMilestoneId.set(key, []);
    tasksByMilestoneId.get(key).push(t);
  }

  return safeMilestones.map((m) => {
    const milestoneId = String(m.milestone_id ?? "");
    const rawTasks = tasksByMilestoneId.get(milestoneId) || [];

    const tasks = rawTasks.map((t) => {
      const statusBucket = normalizeStatus(t.status);
      return {
        id: `T-${t.task_id}`,
        taskId: `T-${t.task_id}`,
        // Raw PMS task_id, used in the save payload
        pmsTaskId: t.task_id,
        // PMS's stable per-task id across versions
        pmsTaskUuid: t.task_uuid || null,
        // PMS task assignee id, saved as task_info.emp_id
        pmsEmpId: t.emp_id || null,
        milestoneShort: m.milestone_title || m.milestone_name || "",
        title: t.task_title || "",
        owner: t.emp_name || "",
        plannedStart: formatPmsDate(t.planned_start_date),
        plannedEnd: formatPmsDate(t.planned_end_date),
        actualStart: formatPmsDate(t.actual_start_date),
        actualEnd: formatPmsDate(t.actual_end_date),
        allocation: "—",
        // PMS's raw status, shown as-is; statusBucket is only for filters and counts
        status: t.status || null,
        statusBucket,
        // Risk Category/Remark are not in the sync payload; dependency is never used as risk
        dependency: t.dependency && t.dependency !== "NO" ? t.dependency : "",
        riskCategory: "",
        remark: "",
      };
    });

    const completedTasks = tasks.filter(
      (t) => t.statusBucket === "Completed",
    ).length;
    const totalTasks = tasks.length;
    const percentage =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
    const status =
      totalTasks === 0
        ? "Not Started"
        : percentage === 100
          ? "Completed"
          : completedTasks > 0 ||
              tasks.some((t) => t.statusBucket === "In Progress")
            ? "In Progress"
            : "Not Started";

    return {
      id: milestoneId || m.milestone_title,
      name: m.milestone_title || m.milestone_name || "",
      totalTasks,
      completedTasks,
      status,
      statusText: `${status} (${completedTasks}/${totalTasks}) • ${percentage}%`,
      tasks,
    };
  });
}
