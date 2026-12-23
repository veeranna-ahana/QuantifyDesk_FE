import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import { getImportedProject } from "@/features/projects/services/projectsService";
import { updateImportProject } from "@/features/projects/services/importProjectService";

import { DETAIL_TABS } from "../constants";
import {
  mapViewToDocuments,
  mapViewToEffortRows,
  mapViewToMilestones,
} from "../utils/mapProjectView";

const TAB_IDS = DETAIL_TABS.map((t) => t.id);

// State + actions for the project view / edit screen (tabs, edit mode, save)
export function useProjectDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") || "Project Overview",
  );
  // Which tab is currently being edited (null = viewing)
  const [editingTab, setEditingTab] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(null);

  // Lifted tab state so Effort/Document edits survive tab switches; Task Info is read-only
  const [taskMilestones, setTaskMilestones] = useState([]);
  const [effortRows, setEffortRows] = useState([]);
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && TAB_IDS.includes(tab)) setActiveTab(tab);
  }, [searchParams]);

  // getImportedProject returns { project_info, task_info, effort_estimates, documents, overview }
  const loadProject = async () => {
    const data = await getImportedProject(id);
    setProject(data);
    const milestones = mapViewToMilestones(data?.task_info?.milestones);
    const baseEffortRows = mapViewToEffortRows(data?.effort_estimates?.members);
    setTaskMilestones(milestones);
    setEffortRows(baseEffortRows);
    setDocuments(mapViewToDocuments(data?.documents));
    return data;
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        await loadProject();
      } catch (err) {
        console.error(err);
        if (mounted) {
          setProject(null);
          setTaskMilestones([]);
          setEffortRows([]);
          setDocuments([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Saves ONLY the given tab
  const saveTab = async (tab, fields) => {
    const info = fields || formData;
    const payload = {};
    if (tab === "Project Info") {
      payload.project_info = {
        project_type:
          info?.projectType ?? project?.project_info?.project_type ?? null,
        nbd_id: info?.nbdId ?? project?.project_info?.nbd_id ?? null,
        o2d_id: info?.o2dId ?? project?.project_info?.o2d_id ?? null,
        project_code:
          info?.projectCode ?? project?.project_info?.project_code ?? null,
        sub_category:
          info?.subCategory ?? project?.project_info?.sub_category ?? null,
        tech_stack_ids:
          info?.techStackIds ?? project?.project_info?.tech_stack_ids ?? [],
        tech_lead_emp_id:
          info?.techLeadEmpId ??
          project?.project_info?.tech_lead_emp_id ??
          null,
        project_manager_emp_id:
          info?.projectManagerEmpId ??
          project?.project_info?.project_manager_emp_id ??
          null,
      };
    } else if (tab === "Effort Details") {
      payload.effort_estimates = effortRows.map((r) => ({
        emp_id: r.empId,
        role: r.role,
        effort_days: Number(r.effortDays) || 0,
        buffer_days: Number(r.bufferDays) || 0,
      }));
    } else if (tab === "Documents Checklist") {
      payload.documents = documents
        .filter((d) => d.link)
        .map((d) => ({
          document_id: d.documentId || null,
          document_name: d.documentId ? null : d.name,
          sharepoint_url: d.link,
        }));
    } else return;

    setSaving(true);
    try {
      await updateImportProject(id, payload);
      await loadProject(); // reload from the DB so every tab reflects exactly what was saved
      toast.success(`${tab} updated successfully!`);
      setEditingTab(null);
      setFormData(null);
    } catch (err) {
      console.error("Save error:", err);
      toast.error(err.response?.data?.message || "Failed to update project.");
    } finally {
      setSaving(false);
    }
  };

  // Cancel discards unsaved edits by refetching the saved project
  const cancelEdit = async () => {
    setEditingTab(null);
    setFormData(null);
    try {
      await loadProject();
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (tab) => {
    setActiveTab(tab);
    setEditingTab(tab);
  };

  // Leaving a tab mid-edit would leave stale unsaved state behind, so confirm and discard it.
  const changeTab = (tab) => {
    if (editingTab && tab !== editingTab) {
      if (!window.confirm("You have unsaved changes. Discard them?")) return;
      cancelEdit();
    }
    setActiveTab(tab);
  };

  return {
    project,
    loading,
    activeTab,
    setActiveTab,
    changeTab,
    editingTab,
    startEdit,
    saving,
    formData,
    setFormData,
    saveTab,
    cancelEdit,
    taskMilestones,
    effortRows,
    setEffortRows,
    documents,
    setDocuments,
  };
}
