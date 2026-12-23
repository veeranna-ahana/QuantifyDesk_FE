import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { WIZARD_STEPS } from "../constants";
import {
  syncPmsProject,
  getProjectTypes,
  createImportProject,
  updateImportProject,
  getPmsProjectTitles,
  getPmsProjectIdByTitle,
} from "../services/importProjectService";
import { getImportedProject } from "../services/projectsService";
import {
  mapViewToDocuments,
  mapViewToEffortRows,
  mapViewToMilestones,
} from "../utils/mapProjectView";
import {
  formatPmsDate,
  mapPmsToMilestones,
  mapProjectDetailsToPmsFields,
  normalizeProjectStatus,
} from "../utils/mapPmsSync";

const EMPTY_PMS = {
  projectName: "",
  customer: "",
  presaleId: "",
  startDate: "",
  endDate: "",
  description: "",
  status: "",
};
const EMPTY_FORM = {
  projectType: "",
  nbdId: "",
  o2dId: "",
  projectCode: "",
  subCategory: "",
  techStackIds: [],
  techLeadEmpId: "",
  projectManagerEmpId: "",
};

// State for the 4-step Import Project wizard: step, PMS sync, form data and saving
export function useImportProjectWizard() {
  const navigate = useNavigate();
  const { projectInfoId: routeProjectId } = useParams();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  // project_info_id of the project this wizard is working on
  const [projectInfoId, setProjectInfoId] = useState(routeProjectId || null);
  const [saving, setSaving] = useState(false);
  const [loadingDraft, setLoadingDraft] = useState(Boolean(routeProjectId));
  const [projectTitle, setProjectTitleRaw] = useState("");
  const [pmsId, setPmsIdRaw] = useState("");
  const [synced, setSynced] = useState(false);
  const [pms, setPms] = useState(EMPTY_PMS);
  const [form, setForm] = useState(EMPTY_FORM);
  const [taskMilestones, setTaskMilestones] = useState([]);
  const [effortRows, setEffortRows] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [creating, setCreating] = useState(false);

  // Project Type dropdown options from the backend
  const projectTypesQuery = useQuery({
    queryKey: ["project-types"],
    queryFn: async () => {
      const data = await getProjectTypes();
      return { projectTypes: data?.projectTypes || [] };
    },
    staleTime: 5 * 60 * 1000,
  });

  // Every distinct PMS project title, for Step 1's searchable dropdown
  const projectTitlesQuery = useQuery({
    queryKey: ["pms-project-titles"],
    queryFn: async () => {
      const data = await getPmsProjectTitles();
      return { titles: data?.titles || [] };
    },
    staleTime: 60 * 1000,
  });

  const syncMutation = useMutation({
    mutationFn: (id) => syncPmsProject(id),
    onSuccess: (data) => {
      const { projectDetails, milestoneDetails, tasksDetails } = data || {};
      if (!projectDetails) {
        toast.error("Project not found in PMS.");
        setSynced(false);
        return;
      }
      setPms(mapProjectDetailsToPmsFields(projectDetails));
      setTaskMilestones(mapPmsToMilestones(milestoneDetails, tasksDetails));
      setSynced(true);
    },
    onError: (err) => {
      const message =
        err.response?.data?.message || "Failed to sync project from PMS.";
      toast.error(message);
      setSynced(false);
      // Nothing else to reset here
    },
  });

  // Resolves the selected title to PMS's CURRENT project_id, then feeds that resolved id into the
  const resolveMutation = useMutation({
    mutationFn: (title) => getPmsProjectIdByTitle(title),
    onSuccess: (data) => {
      const resolvedId = data?.project_id;
      if (!resolvedId) {
        toast.error(`Could not resolve a current PMS project for this title.`);
        setSynced(false);
        return;
      }
      setPmsIdRaw(String(resolvedId));
      syncMutation.mutate(String(resolvedId));
    },
    onError: (err) => {
      const message =
        err.response?.data?.message ||
        "Failed to resolve this project title in PMS.";
      toast.error(message);
      setSynced(false);
    },
  });

  // Picking a project title resolves it to the current PMS id and syncs
  const selectProjectTitle = (title) => {
    setProjectTitleRaw(title);
    setPmsIdRaw("");
    setSynced(false);
    setPms(EMPTY_PMS);
    setForm(EMPTY_FORM);
    setTaskMilestones([]);
    setEffortRows([]);
    setDocuments([]);
    if (title) resolveMutation.mutate(title);
  };

  // On refresh, rebuild every step's state from the saved draft
  const hydratedFor = useRef(null);
  useEffect(() => {
    if (!routeProjectId) return;
    if (hydratedFor.current === routeProjectId) return;
    hydratedFor.current = routeProjectId;
    let cancelled = false;
    (async () => {
      try {
        setLoadingDraft(true);
        const data = await getImportedProject(routeProjectId);
        if (cancelled) return;
        const info = data?.project_info;
        if (!info) throw new Error("Draft not found");
        setProjectInfoId(routeProjectId);
        setPmsIdRaw(String(info.pms_id || ""));
        setProjectTitleRaw(info.project_name || "");
        setPms({
          projectName: info.project_name || "",
          customer: info.customer_name || "",
          presaleId: info.presale_id || "",
          startDate: formatPmsDate(info.start_date),
          endDate: formatPmsDate(info.end_date),
          description: info.description || "",
          status: normalizeProjectStatus(info.project_status),
        });
        setForm({
          projectType: info.project_type || "",
          nbdId: info.nbd_id || "",
          o2dId: info.o2d_id || "",
          projectCode: info.project_code || "",
          subCategory: info.sub_category || "",
          techStackIds: (info.tech_stack_ids || []).map(String),
          techLeadEmpId: info.tech_lead_emp_id || "",
          projectManagerEmpId: info.project_manager_emp_id || "",
        });
        setTaskMilestones(mapViewToMilestones(data?.task_info?.milestones));
        setEffortRows(mapViewToEffortRows(data?.effort_estimates?.members));
        setDocuments(mapViewToDocuments(data?.documents));
        setSynced(true);
        const urlStep = Number(searchParams.get("step"));
        setStep(
          Number.isInteger(urlStep) &&
            urlStep >= 1 &&
            urlStep <= WIZARD_STEPS.length
            ? urlStep
            : 2,
        );
      } catch (err) {
        console.error(err);
        toast.error("Could not load this project.");
        navigate("/projects", { replace: true });
      } finally {
        if (!cancelled) setLoadingDraft(false);
      }
    })();
    return () => {
      cancelled = true;
      // Lets a re-run (React StrictMode's double effect, or a changed draft id) load again.
      if (hydratedFor.current === routeProjectId) hydratedFor.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeProjectId]);

  // The body every save sends: only what we own
  const buildBody = () => ({
    pms_project_id: pmsId.trim(),
    // Stored so the Projects list has a title even if a live PMS lookup fails
    pms_project_title: pms.projectName || projectTitle || null,
    project_info: {
      project_type: form.projectType || null,
      nbd_id: form.nbdId || null,
      o2d_id: form.o2dId || null,
      project_code: form.projectCode || null,
      sub_category: form.subCategory || null,
      tech_stack_ids: form.techStackIds || [],
      tech_lead_emp_id: form.techLeadEmpId || null,
      project_manager_emp_id: form.projectManagerEmpId || null,
    },
    tasks: taskMilestones.flatMap((m) =>
      (m.tasks || [])
        .filter((t) => t.pmsTaskId)
        .map((t) => ({
          pms_task_id: t.pmsTaskId,
          task_uuid: t.pmsTaskUuid || null,
          emp_id: t.pmsEmpId || null,
        })),
    ),
    effort_estimates: effortRows.map((r) => ({
      emp_id: r.empId,
      role: r.role,
      effort_days: Number(r.effortDays) || 0,
      buffer_days: Number(r.bufferDays) || 0,
    })),
    // A master document (documentId) or a custom one (name only)
    documents: documents
      .filter((d) => d.link)
      .map((d) => ({
        document_id: d.documentId || null,
        document_name: d.documentId ? null : d.name,
        sharepoint_url: d.link,
      })),
  });

  // Moves to a step and mirrors it in the URL (once the project exists) so a refresh resumes there.
  const goToStep = (n, id = projectInfoId) => {
    const target = Math.max(1, Math.min(n, WIZARD_STEPS.length));
    setStep(target);
    if (id) {
      hydratedFor.current = String(id);
      navigate(`/projects/import/${id}?step=${target}`, { replace: true });
    }
  };

  // "Save and Next": saves everything entered so far, then moves to the next step
  const saveAndNext = async () => {
    if (!pmsId.trim()) {
      toast.error("Sync a PMS project first.");
      return;
    }
    setSaving(true);
    try {
      let id = projectInfoId;
      if (!id) {
        const data = await createImportProject(buildBody());
        id = String(data?.project_info_id);
        setProjectInfoId(id);
      } else {
        await updateImportProject(id, buildBody());
      }
      toast.success("Saved");
      goToStep(step + 1, id);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to save. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  /** Single object in the shape ProjectInfoForm expects. */
  const values = { ...pms, ...form };
  const changeValue = (field, value) => {
    if (field === "description") return; // description is a read-only PMS field, in every mode
    setForm((f) => ({ ...f, [field]: value }));
  };

  return {
    step,
    steps: WIZARD_STEPS,
    goTo: (id) => id < step && goToStep(id), // only completed steps are clickable
    next: saveAndNext,
    saving,
    loadingDraft,
    projectInfoId,
    back: () => goToStep(step - 1),
    cancel: () => navigate("/projects"),
    // Final create: sends Steps 1-4 to POST /api/import-project
    create: async () => {
      if (!pmsId.trim()) {
        toast.error("Sync a PMS project first.");
        return;
      }
      setCreating(true);
      try {
        // axiosInstance's response interceptor already unwraps to response.data.
        const data = projectInfoId
          ? await updateImportProject(projectInfoId, buildBody())
          : await createImportProject(buildBody());
        toast.success(
          projectInfoId
            ? "Project saved successfully!"
            : data?.message || "Project created successfully!",
        );
        navigate("/projects");
      } catch (err) {
        const message =
          err.response?.data?.message || "Failed to create project.";
        toast.error(message);
      } finally {
        setCreating(false);
      }
    },
    creating,
    pmsId,
    synced,
    projectTitle,
    setProjectTitle: selectProjectTitle,
    projectTitleOptions: (projectTitlesQuery.data?.titles || []).map((t) => ({
      value: t,
      label: t,
    })),
    loadingProjectTitles: projectTitlesQuery.isLoading,
    // One spinner across both lookups (title → id, then sync)
    syncing: resolveMutation.isPending || syncMutation.isPending,
    values,
    changeValue,
    // Read-only Task Info data; sent as `tasks` on create
    taskMilestones,
    // Kept here, not in EffortPanel, so added members survive step navigation
    effortRows,
    setEffortRows,
    // Document links, kept here so they survive step navigation
    documents,
    setDocuments,
    projectTypeOptions: projectTypesQuery.data?.projectTypes || [],
  };
}
