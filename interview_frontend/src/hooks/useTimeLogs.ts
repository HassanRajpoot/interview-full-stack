"use client";

import { useCallback, useState } from "react";
import { api } from "@/lib/api";
import type {
  TimeLog,
  CreateTimeLogInput,
  UpdateTimeLogInput,
  TimeLogStatus,
} from "@/types";

export interface TimeLogsFilters {
  projectId?: string;
  status?: TimeLogStatus;
  logDateFrom?: string;
  logDateTo?: string;
  page?: number;
  limit?: number;
}

export function useTimeLogs(projectId: string | null) {
  const [logs, setLogs] = useState<TimeLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const fetchTimeLogs = useCallback(
    async (filters?: TimeLogsFilters) => {
      const id = projectId ?? filters?.projectId;
      if (!id || id === "undefined" || id === "null") return [];
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set("project_id", id);
        if (filters?.status) params.set("status", filters.status);
        if (filters?.logDateFrom) params.set("log_date_from", filters.logDateFrom);
        if (filters?.logDateTo) params.set("log_date_to", filters.logDateTo);
        if (filters?.page != null) params.set("page", String(filters.page));
        if (filters?.limit != null) params.set("limit", String(filters.limit));
        const query = params.toString();
        const data = await api<TimeLog[] | { items: TimeLog[]; total?: number }>(
          `/time-logs?${query}`
        );
        const items = Array.isArray(data) ? data : data.items ?? [];
        setLogs(items);
        setTotal(Array.isArray(data) ? data.length : (data as { total?: number }).total ?? items.length);
        return items;
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Failed to fetch time logs";
        setError(message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [projectId]
  );

  return {
    logs,
    total,
    loading,
    error,
    fetchTimeLogs,
  };
}

export function useTimeLogMutations(projectId: string | null, onSuccess?: () => void) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const createTimeLog = useCallback(
    async (input: Omit<CreateTimeLogInput, "project_id">) => {
      if (!projectId || projectId === "undefined" || projectId === "null") {
        setError("Project is required.");
        throw new Error("Project is required.");
      }
      const payload: CreateTimeLogInput = {
        project_id: projectId,
        hours: input.hours,
        notes: input.notes ?? "",
        log_date: input.log_date,
        status: input.status ?? "todo",
      };
      setLoading(true);
      setError(null);
      try {
        const data = await api<TimeLog>("/time-logs", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        onSuccess?.();
        return data;
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Failed to create time log";
        setError(message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [projectId, onSuccess]
  );

  const updateTimeLog = useCallback(
    async (id: string, input: UpdateTimeLogInput) => {
      setLoading(true);
      setError(null);
      try {
        const data = await api<TimeLog>(`/time-logs/${id}`, {
          method: "PATCH",
          body: JSON.stringify(input),
        });
        onSuccess?.();
        return data;
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Failed to update time log";
        setError(message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [onSuccess]
  );

  const updateTimeLogStatus = useCallback(
    async (id: string, status: TimeLogStatus) => {
      return updateTimeLog(id, { status });
    },
    [updateTimeLog]
  );

  const deleteTimeLog = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        await api(`/time-logs/${id}`, { method: "DELETE" });
        onSuccess?.();
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Failed to delete time log";
        setError(message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [onSuccess]
  );

  return {
    createTimeLog,
    updateTimeLog,
    updateTimeLogStatus,
    deleteTimeLog,
    clearError,
    loading,
    error,
  };
}
