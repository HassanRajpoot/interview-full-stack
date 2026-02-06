"use client";

import { useState, useEffect } from "react";
import type { TimeLog, TimeLogStatus } from "@/types";
import { useTimeLogMutations } from "@/hooks";

const STATUS_OPTIONS: TimeLogStatus[] = ["todo", "in-progress", "done"];

interface TimeLogFormProps {
  projectId: string;
  editing?: TimeLog | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function TimeLogForm({
  projectId,
  editing,
  onSuccess,
  onCancel,
}: TimeLogFormProps) {
  const { createTimeLog, updateTimeLog, deleteTimeLog, clearError, loading, error } = useTimeLogMutations(
    projectId,
    () => {
      onSuccess?.();
      reset();
    }
  );

  const [hours, setHours] = useState("");
  const [notes, setNotes] = useState("");
  const [logDate, setLogDate] = useState("");
  const [status, setStatus] = useState<TimeLogStatus>("todo");

  useEffect(() => {
    clearError();
    if (editing) {
      const h = Number(editing.hours);
      setHours(h % 1 === 0 ? String(Math.round(h)) : String(Number(h.toFixed(2))));
      setNotes(editing.notes ?? "");
      setLogDate(editing.log_date || "");
      setStatus(editing.status || "todo");
    } else {
      setLogDate(new Date().toISOString().slice(0, 10));
      setHours("");
      setNotes("");
      setStatus("todo");
    }
  }, [editing, clearError]);

  const reset = () => {
    setHours("");
    setNotes("");
    setLogDate(new Date().toISOString().slice(0, 10));
    setStatus("todo");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = hours.trim().replace(",", ".");
    const num = parseFloat(normalized);
    if (Number.isNaN(num) || num <= 0) {
      return;
    }
    if (num > 12) {
      return;
    }
    const hoursValue = Math.round(num * 100) / 100;
    try {
      if (editing) {
        await updateTimeLog(String(editing.id), {
          hours: hoursValue,
          notes: notes ?? "",
          log_date: logDate,
          status,
        });
      } else {
        await createTimeLog({
          hours: hoursValue,
          notes: notes ?? "",
          log_date: logDate,
          status,
        });
      }
    } catch {
      // error shown from hook state
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Hours</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            max="12"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="input mt-1"
            placeholder="e.g. 2.5 or 11"
            required
          />
          <p className="mt-1 text-xs text-slate-500">
            Positive only, max 12 per day
          </p>
        </div>
        <div>
          <label className="label">Date</label>
          <input
            type="date"
            value={logDate}
            onChange={(e) => setLogDate(e.target.value)}
            className="input mt-1"
            required
          />
        </div>
      </div>
      <div>
        <label className="label">Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as TimeLogStatus)}
          className="input mt-1"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s === "in-progress" ? "In Progress" : s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="input mt-1 min-h-[80px]"
          rows={2}
          placeholder="What did you work on?"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {editing ? "Update" : "Add"} time log
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
        {editing && (
          <button
            type="button"
            onClick={async () => {
              if (confirm("Delete this time log?")) {
                await deleteTimeLog(String(editing.id));
                onSuccess?.();
                onCancel?.();
              }
            }}
            disabled={loading}
            className="btn-danger"
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
