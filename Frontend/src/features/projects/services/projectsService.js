// src/features/projects/services/projectsService.js
import axiosInstance from "@/shared/axiosInstance";

/** GET /api/import-project row -> the shape ProjectsTable/useProjects already expect. */
function mapImportedProject(p) {
  return {
    id: p.project_info_id,
    pmsId: p.project_id,
    projectName: p.project_title || `PMS Project ${p.project_id}`,
    customer: p.customer_name || "—",
    // Project coordinator, shown as Owner
    owner: p.project_coordinator || "—",
    // Computed status (In Progress / On Hold / Completed) with schedule sub status
    status: p.status || null,
    subStatus: p.sub_status || null,
    pmsStatus: p.pms_status || null,
    startDate: p.planned_start_date || "",
    endDate: p.planned_end_date || "",
    actualStartDate: p.actual_start_date || "",
    actualEndDate: p.actual_end_date || "",
    description: p.description || "",
    // ── Locally owned (ours, not PMS) ─────────────────────────────────
    projectType: p.project_type || "—",
    nbdId: p.nbd_id || "—",
    o2dId: p.o2d_id || "—",
    projectCode: p.project_code || "—",
    subCategory: p.sub_category || "—",
    createdAt: p.created_at || null,
  };
}

/** Fetch all imported projects for the Projects table — real data, no mock fallback. */
export const getProjects = async () => {
  const data = await axiosInstance.get("/api/import-project");
  return (data?.projects || []).map(mapImportedProject);
};

// Full view of one imported project (GET /api/import-project/:projectInfoId)
export const getImportedProject = (projectInfoId) =>
  axiosInstance.get(`/api/import-project/${projectInfoId}`);

// Placeholder for file-based import
export const importProjects = (file) =>
  new Promise((resolve) => {
    setTimeout(() => {
      // console.log("Import Project clicked – file:", file?.name ?? "none");
      resolve({ success: true });
    }, 300);
  });
