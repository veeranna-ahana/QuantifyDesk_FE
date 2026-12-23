import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

import { getProjects } from "@/features/projects/services/projectsService";
import { MAIN_STATUS_LIST, fromSlug, toSlug } from "@/lib/projectStatus";
import {
  selectCurrentPage,
  selectError,
  selectLoading,
  selectPageSize,
  setCurrentPage,
  setError,
  setLoading,
  setProjects,
} from "@/store/slices/projectsSlice";

const ALL = "all";

// Data + filter/pagination state for the Projects list; status filter lives in the URL (?status=)
export function useProjects() {
  const dispatch = useDispatch();
  const loading = useSelector(selectLoading);
  const error = useSelector(selectError);
  const page = useSelector(selectCurrentPage);
  const pageSize = useSelector(selectPageSize);
  const allProjects = useSelector((s) => s.projects.projects);

  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");

  const statusFilter =
    fromSlug(searchParams.get("status"), MAIN_STATUS_LIST) ?? ALL;

  const setStatusFilter = (status) => {
    const params = new URLSearchParams();
    if (status !== ALL) params.set("status", toSlug(status));
    setSearchParams(params, { replace: true });
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      dispatch(setLoading(true));
      try {
        const data = await getProjects();
        if (!cancelled) {
          dispatch(setProjects(data));
          dispatch(setError(null));
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err.response?.status === 401
              ? "Your session has expired. Please log in again."
              : err.response?.data?.message ||
                err.message ||
                "Failed to load projects";
          dispatch(setError(message));
        }
      } finally {
        if (!cancelled) dispatch(setLoading(false));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  const counts = useMemo(() => {
    const c = { [ALL]: allProjects.length };
    allProjects.forEach((p) => {
      if (p.status) c[p.status] = (c[p.status] ?? 0) + 1;
    });
    return c;
  }, [allProjects]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProjects.filter((p) => {
      const okStatus = statusFilter === ALL || p.status === statusFilter;
      const okSearch =
        !q ||
        [p.projectName, String(p.pmsId ?? ""), p.customer].some((v) =>
          v?.toLowerCase().includes(q),
        );
      return okStatus && okSearch;
    });
  }, [allProjects, searchQuery, statusFilter]);

  useEffect(() => {
    dispatch(setCurrentPage(1));
  }, [searchQuery, statusFilter, dispatch]);

  const start = (page - 1) * pageSize;
  return {
    projects: filtered.slice(start, start + pageSize),
    counts,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    page,
    setPage: (p) => dispatch(setCurrentPage(p)),
    totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
    totalItems: filtered.length,
    pageSize,
  };
}
