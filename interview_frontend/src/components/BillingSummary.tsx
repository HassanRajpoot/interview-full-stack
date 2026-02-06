"use client";

import { useEffect } from "react";
import { useBillingSummary } from "@/hooks";

interface BillingSummaryProps {
  projectId: string;
  refreshTrigger?: number;
  onRefresh?: () => void;
}

export function BillingSummary({ projectId, refreshTrigger, onRefresh }: BillingSummaryProps) {
  const { summary, loading, error, fetchBillingSummary } =
    useBillingSummary(projectId);

  useEffect(() => {
    fetchBillingSummary();
  }, [projectId, fetchBillingSummary, refreshTrigger]);

  const refresh = () => {
    fetchBillingSummary();
    onRefresh?.();
  };

  if (loading && !summary) {
    return <div className="text-slate-500">Loading billing summary…</div>;
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
        {error}
        <button
          type="button"
          onClick={refresh}
          className="ml-2 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!summary) {
    return null;
  }

  const totalHours = Number(summary.total_hours) || 0;
  const totalAmount = Number(summary.total_amount) || 0;

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Billing summary</h3>
        <button
          type="button"
          onClick={refresh}
          className="btn-secondary text-sm"
        >
          Refresh
        </button>
      </div>
      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-sm text-slate-600">Total hours</p>
          <p className="text-2xl font-bold text-slate-900">
            {totalHours.toFixed(2)}h
          </p>
        </div>
        <div>
          <p className="text-sm text-slate-600">Total amount</p>
          <p className="text-2xl font-bold text-slate-900">
            ${totalAmount.toFixed(2)}
          </p>
        </div>
      </div>
      {summary.hours_by_user?.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-medium text-slate-700">By user</h4>
          <ul className="mt-2 space-y-1">
            {summary.hours_by_user.map((u) => (
              <li
                key={u.user_id}
                className="flex justify-between text-sm text-slate-600"
              >
                <span>{u.user_name ?? u.user_id}</span>
                <span>{(Number(u.hours) || 0).toFixed(2)}h</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {summary.hours_by_date?.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-medium text-slate-700">By date</h4>
          <ul className="mt-2 space-y-1">
            {summary.hours_by_date.map((d) => (
              <li
                key={d.date}
                className="flex justify-between text-sm text-slate-600"
              >
                <span>{d.date}</span>
                <span>{(Number(d.hours) || 0).toFixed(2)}h</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
