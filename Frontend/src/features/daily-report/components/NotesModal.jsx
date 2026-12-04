import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  NotebookPen,
  AlertCircle,
  RefreshCw,
  Clock,
  MessageSquareText,
  ListTodo,
} from "lucide-react";

import api from "@/api/axios";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";

function NoteSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex animate-pulse gap-3">
          <div className="h-9 w-9 shrink-0 rounded-full bg-[#EFF4FF]" />
          <div className="flex-1 space-y-2.5 rounded-xl border border-[#EFF4FF] bg-white p-3.5">
            <div className="h-3 w-1/3 rounded bg-[#EFF4FF]" />
            <div className="h-3 w-full rounded bg-[#EFF4FF]" />
            <div className="h-3 w-2/3 rounded bg-[#EFF4FF]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function NoteItem({ note, index }) {
  const [shown, setShown] = useState(false);

  // staggered entrance
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <li
      style={{ transitionDelay: `${index * 60}ms` }}
      className={`group flex gap-3 transition-all duration-500 ease-out ${
        shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      }`}
    >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-action-primary text-xs font-medium text-ink-on-primary transition-colors">
              {getInitials(note.empName)}
          </div>
     

      <div className="min-w-0 flex-1 rounded-xl rounded-tl-sm border border-[#EFF4FF] bg-white px-4 py-3 shadow-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#7458F5]/30 group-hover:shadow-[0_8px_24px_rgba(116,88,245,0.12)]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[13px] font-semibold text-[#7458F5]">
            {note.empName}
          </span>
          {note.designation && (
            <span className="rounded-full bg-[#EFF4FF] px-2 py-0.5 text-[10px] font-medium text-[#7458F5]">
              {note.designation}
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-ink-muted">
            <Clock className="h-3 w-3" />
            {note.createdDateDisplay}
          </span>
        </div>
        <p className="mt-2 whitespace-pre-wrap break-words text-[13px] leading-relaxed text-ink-secondary">
          {note.description}
        </p>
      </div>
    </li>
  );
}

export function NotesModal({ taskUuid, taskName, onClose }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visible, setVisible] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Fetch notes
  useEffect(() => {
    if (!taskUuid) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .get(`/api/daily-reports/notes/${taskUuid}`)
      .then((res) => {
        if (!cancelled) setNotes(res.data?.notes || []);
      })
      .catch((err) => {
        if (!cancelled)
          setError(
            err.response?.data?.message ||
              "Failed to load notes for this task.",
          );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [taskUuid, reloadKey]);

  // Animated close (plays exit transition, then calls onClose)
  const handleClose = useCallback(() => {
    setVisible(false);
    setTimeout(() => onCloseRef.current?.(), 200);
  }, []);

  // Enter animation, Esc to close, lock background scroll
  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    const onKey = (e) => e.key === "Escape" && handleClose();
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [handleClose]);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notes-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#EFF4FF] bg-white shadow-[0_24px_60px_rgba(116,88,245,0.18)] transition-all duration-300 ease-out ${
          visible
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-4 scale-95 opacity-0"
        }`}
      >
        {/* Header */}
        <div className="flex items-start gap-3 border-b border-[#EFF4FF] bg-[#EFF4FF] px-5 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7458F5] shadow-sm ring-1 ring-[#7458F5]/10">
            <NotebookPen className="h-[18px] w-[18px]" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3
                id="notes-modal-title"
                className="text-[15px] font-semibold text-ink-primary"
              >
                Task Notes
              </h3>
              {!loading && !error && notes.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#7458F5] ring-1 ring-[#7458F5]/15">
                  <MessageSquareText className="h-3 w-3" />
                  {notes.length}
                </span>
              )}
            </div>
            {taskName && (
              <p
                className="mt-1 flex items-center gap-1.5 truncate text-[12px] text-ink-muted"
                title={taskName}
              >
                <ListTodo className="h-3 w-3 shrink-0 text-[#7458F5]" />
                <span className="truncate">{taskName}</span>
              </p>
            )}
          </div>

          <button
            onClick={handleClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-[#7458F5] transition-all duration-300 hover:rotate-90 hover:bg-white hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7458F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-[#F8F9FC] px-5 py-5">
          {loading && <NoteSkeleton />}

          {!loading && error && (
            <div className="flex animate-[fadeIn_.3s_ease-out] flex-col items-center gap-3 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500 ring-4 ring-red-50/60">
                <AlertCircle className="h-5 w-5" />
              </div>
              <p className="max-w-xs text-[13px] text-red-600">{error}</p>
              <button
                onClick={retry}
                className="group inline-flex items-center gap-1.5 rounded-lg border border-[#EFF4FF] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#7458F5] shadow-sm transition-all duration-200 hover:border-[#7458F5]/30 hover:shadow-md active:scale-95"
              >
                <RefreshCw className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-180" />
                Try again
              </button>
            </div>
          )}

          {!loading && !error && notes.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF4FF] text-[#7458F5] ring-4 ring-[#EFF4FF]/60">
                <NotebookPen className="h-6 w-6" />
              </div>
              <p className="mt-2 text-[13px] font-semibold text-ink-primary">
                No notes yet
              </p>
              <p className="text-[12px] text-ink-muted">
                Notes added to this task will show up here.
              </p>
            </div>
          )}

          {!loading && !error && notes.length > 0 && (
            <ul className="space-y-4">
              {notes.map((n, i) => (
                <NoteItem key={n.noteId} note={n} index={i} />
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#EFF4FF] bg-white px-5 py-3">
          <button
            onClick={handleClose}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action-primary-ring focus-visible:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none bg-action-primary text-ink-on-primary hover:bg-action-primary-hover h-control-md px-4 text-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}