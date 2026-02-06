"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useProject } from "@/hooks";
import { TimeLogForm } from "@/components/TimeLogForm";
import { BillingSummary } from "@/components/BillingSummary";
import type { TimeLog } from "@/types";

const TimeLogKanban = dynamic(
  () => import("@/components/TimeLogKanban").then((m) => ({ default: m.TimeLogKanban })),
  { ssr: false, loading: () => <div className="text-slate-500">Loading time logs…</div> }
);

export default function ProjectDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const id = params?.id ?? "";
  const { project, loading, error, fetchProject } = useProject(id);
  const [showForm, setShowForm] = useState(false);
  const [editingLog, setEditingLog] = useState<TimeLog | null>(null);
  const [billingRefreshTrigger, setBillingRefreshTrigger] = useState(0);
  const [timeLogsRefreshTrigger, setTimeLogsRefreshTrigger] = useState(0);

  useEffect(() => {
    fetchProject();
  }, [id, fetchProject]);

  const refreshBilling = useCallback(() => {
    setBillingRefreshTrigger((n) => n + 1);
  }, []);

  const handleEdit = useCallback((log: TimeLog) => {
    setEditingLog(log);
    setShowForm(true);
  }, []);

  const handleFormSuccess = useCallback(() => {
    setShowForm(false);
    setEditingLog(null);
    refreshBilling();
    setTimeLogsRefreshTrigger((n) => n + 1);
  }, [refreshBilling]);

  if (loading && !project) {
    return <div className="text-slate-500">Loading project…</div>;
  }

  if (error || !project) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-700">
        {error ?? "Project not found"}
        <Link href="/projects" className="ml-2 underline">
          Back to projects
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/projects"
            className="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            ← Projects
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">{project.name}</h1>
          <p className="mt-1 text-slate-600">{project.description || "—"}</p>
          <div className="mt-2 flex items-center gap-3 text-sm">
            <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
              {project.status}
            </span>
            <span className="text-slate-600">
              ${Number(project.billing_rate) || project.billing_rate}/hr
            </span>
          </div>
        </div>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Time logs</h2>
          <button
            type="button"
            onClick={() => {
              setEditingLog(null);
              setShowForm(!showForm);
            }}
            className="btn-primary"
          >
            {showForm ? "Hide form" : "Add time log"}
          </button>
        </div>
        {showForm && (
          <div className="card mb-6 p-6">
            <h3 className="text-base font-medium text-slate-900">
              {editingLog ? "Edit time log" : "New time log"}
            </h3>
            <div className="mt-4">
              <TimeLogForm
                projectId={id}
                editing={editingLog}
                onSuccess={handleFormSuccess}
                onCancel={() => {
                  setShowForm(false);
                  setEditingLog(null);
                }}
              />
            </div>
          </div>
        )}
        <TimeLogKanban
          projectId={id}
          onEdit={handleEdit}
          onRefreshBilling={refreshBilling}
          refreshTrigger={timeLogsRefreshTrigger}
        />
      </section>

      <section>
        <BillingSummary projectId={id} refreshTrigger={billingRefreshTrigger} />
      </section>
    </div>
  );
}
