"use client";

import { useCallback, useEffect, useMemo } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import type { TimeLog, TimeLogStatus } from "@/types";
import { useTimeLogs, useTimeLogMutations } from "@/hooks";

const COLUMNS: { id: TimeLogStatus; title: string }[] = [
  { id: "todo", title: "Todo" },
  { id: "in-progress", title: "In Progress" },
  { id: "done", title: "Done" },
];

function formatHours(hours: number | string): string {
  const n = Number(hours);
  if (Number.isNaN(n)) return "0";
  return n % 1 === 0 ? String(Math.round(n)) : n.toFixed(2);
}

interface TimeLogKanbanProps {
  projectId: string;
  onEdit?: (log: TimeLog) => void;
  onRefreshBilling?: () => void;
  /** Increment to refetch the list (e.g. after adding/editing/deleting a time log). */
  refreshTrigger?: number;
}

export function TimeLogKanban({
  projectId,
  onEdit,
  onRefreshBilling,
  refreshTrigger,
}: TimeLogKanbanProps) {
  const { logs, loading, fetchTimeLogs } = useTimeLogs(projectId);
  const { updateTimeLogStatus } = useTimeLogMutations(projectId, () => {
    fetchTimeLogs();
    onRefreshBilling?.();
  });

  useEffect(() => {
    fetchTimeLogs();
  }, [projectId, fetchTimeLogs]);

  useEffect(() => {
    if (refreshTrigger != null && refreshTrigger > 0) {
      fetchTimeLogs();
    }
  }, [refreshTrigger, fetchTimeLogs]);

  const onDragEnd = useCallback(
    async (result: { destination?: { droppableId: string }; draggableId: string }) => {
      if (!result.destination) return;
      const newStatus = result.destination.droppableId as TimeLogStatus;
      if (!COLUMNS.some((c) => c.id === newStatus)) return;
      try {
        await updateTimeLogStatus(result.draggableId, newStatus);
      } catch {
        fetchTimeLogs();
      }
    },
    [updateTimeLogStatus, fetchTimeLogs]
  );

  const logsByStatus = useMemo(
    () => ({
      todo: logs.filter((l) => l.status === "todo"),
      "in-progress": logs.filter((l) => l.status === "in-progress"),
      done: logs.filter((l) => l.status === "done"),
    }),
    [logs]
  );

  if (loading && logs.length === 0) {
    return <div className="text-slate-500">Loading time logs…</div>;
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {COLUMNS.map((col) => (
          <div
            key={col.id}
            className="rounded-xl border border-slate-200 bg-slate-50/50 p-3"
          >
            <h3 className="mb-3 font-medium text-slate-700">{col.title}</h3>
            <Droppable droppableId={col.id}>
              {(provided, snapshot) => (
                <ul
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-h-[120px] space-y-2 rounded-lg transition-colors ${
                    snapshot.isDraggingOver ? "bg-primary-50/50" : ""
                  }`}
                >
                  {logsByStatus[col.id].map((log, index) => (
                    <Draggable
                      key={log.id}
                      draggableId={log.id}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <li
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`cursor-grab rounded-lg border border-slate-200 bg-white p-3 shadow-sm active:cursor-grabbing ${
                            snapshot.isDragging ? "shadow-md" : ""
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-slate-900">
                                {formatHours(log.hours)}h
                              </p>
                              <p className="mt-0.5 truncate text-sm text-slate-600">
                                {log.notes || "—"}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                {log.log_date}
                              </p>
                            </div>
                            {onEdit && (
                              <button
                                type="button"
                                onClick={() => onEdit(log)}
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                                aria-label="Edit"
                              >
                                Edit
                              </button>
                            )}
                          </div>
                        </li>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </ul>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}
