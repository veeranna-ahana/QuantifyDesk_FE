import { useMemo, useState } from "react";

export const MILESTONE_PAGE_SIZE = 10;

const TAB_STATUS = {
  "in-progress": "In Progress",
  "last-completed": "Completed",
  "total-completed": "Completed",
  "not-started": "Not Started",
};

// Blockers/Delayed/Due Today have no defined source yet, so they stay 0
const EMPTY_ALERTS = { lastCompleted: 0, blockers: 0, delayed: 0, dueToday: 0 };

// Read-only Task Info state: search, milestone/status filters and pagination over PMS milestones
export function useTaskInfo(milestones) {
  const safeMilestones = useMemo(() => milestones || [], [milestones]);
  const [search, setSearch] = useState("");
  const [milestoneId, setMilestoneId] = useState("");
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState({ [safeMilestones[0]?.id]: true });

  const visibleMilestones = useMemo(() => {
    const q = search.trim().toLowerCase();
    return safeMilestones
      .filter((m) => !milestoneId || m.id === milestoneId)
      .map((m) => {
        let tasks = m.tasks;
        if (TAB_STATUS[tab])
          tasks = tasks.filter((t) => t.statusBucket === TAB_STATUS[tab]);
        if (q)
          tasks = tasks.filter(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              t.taskId.toLowerCase().includes(q),
          );
        return { ...m, tasks };
      })
      .filter((m) =>
        search.trim()
          ? m.name.toLowerCase().includes(q) || m.tasks.length > 0
          : tab === "all" || m.tasks.length > 0,
      );
  }, [safeMilestones, search, milestoneId, tab]);

  const toggleMilestone = (id) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const summary = useMemo(() => {
    let total = 0,
      completed = 0,
      inProgress = 0,
      notStarted = 0,
      milestoneCompleted = 0;
    safeMilestones.forEach((m) => {
      total += m.totalTasks;
      completed += m.completedTasks;
      inProgress += m.tasks.filter(
        (t) => t.statusBucket === "In Progress",
      ).length;
      notStarted += m.tasks.filter(
        (t) => t.statusBucket === "Not Started",
      ).length;
      if (m.status === "Completed") milestoneCompleted++;
    });
    return {
      totalMilestones: safeMilestones.length,
      milestonesCompleted: milestoneCompleted,
      totalTasks: total,
      completed,
      inProgress,
      notStarted,
    };
  }, [safeMilestones]);

  const totalPages = Math.max(
    1,
    Math.ceil(visibleMilestones.length / MILESTONE_PAGE_SIZE),
  );

  const paginatedMilestones = useMemo(() => {
    const start = (page - 1) * MILESTONE_PAGE_SIZE;
    return visibleMilestones.slice(start, start + MILESTONE_PAGE_SIZE);
  }, [visibleMilestones, page]);

  return {
    milestones: safeMilestones,
    visibleMilestones,
    paginatedMilestones,
    summary,
    alerts: EMPTY_ALERTS,
    search,
    setSearch: (v) => {
      setSearch(v);
      setPage(1);
    },
    milestoneId,
    setMilestoneId: (v) => {
      setMilestoneId(v);
      setPage(1);
    },
    tab,
    setTab: (v) => {
      setTab(v);
      setPage(1);
    },
    page,
    setPage,
    totalPages,
    pageSize: MILESTONE_PAGE_SIZE,
    totalItems: visibleMilestones.length,
    expanded,
    toggleMilestone,
  };
}
