"use client";

import { useCallback, useState } from "react";
import { api } from "@/lib/api";
import type { BillingSummary } from "@/types";

export function useBillingSummary(projectId: string | null) {
  const [summary, setSummary] = useState<BillingSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBillingSummary = useCallback(async () => {
    if (!projectId) return null;
    setLoading(true);
    setError(null);
    try {
      const data = await api<BillingSummary>(
        `/projects/${projectId}/billing-summary`
      );
      setSummary(data);
      return data;
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to fetch billing summary";
      setError(message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  return {
    summary,
    loading,
    error,
    fetchBillingSummary,
  };
}
