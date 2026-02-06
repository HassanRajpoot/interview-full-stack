"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useProjects, useProjectMutations, useAuth } from "@/hooks";
import type { ProjectStatus } from "@/types";

const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: "Active",
  completed: "Completed",
  archived: "Archived",
};

export default function ProjectsPage() {
  const { projects, loading, error, fetchProjects } = useProjects();
  const { createProject, updateProject, archiveProject, loading: mutating } =
    useProjectMutations(fetchProjects);
  const { isAdmin } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formRate, setFormRate] = useState("");
  const [formStatus, setFormStatus] = useState<ProjectStatus>("active");

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const resetForm = () => {
    setFormName("");
    setFormDesc("");
    setFormRate("");
    setFormStatus("active");
    setEditingId(null);
    setShowForm(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const rate = parseFloat(formRate);
    if (Number.isNaN(rate) || rate < 0) return;
    try {
      await createProject({
        name: formName,
        description: formDesc,
        billing_rate: rate,
        status: formStatus,
      });
      resetForm();
    } catch {
      // error state in hook
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    const rate = formRate ? parseFloat(formRate) : undefined;
    if (rate !== undefined && (Number.isNaN(rate) || rate < 0)) return;
    try {
      await updateProject(editingId, {
        name: formName || undefined,
        description: formDesc || undefined,
        billing_rate: rate,
        status: formStatus,
      });
      resetForm();
    } catch {
      // error state in hook
    }
  };

  const startEdit = (p: { id: string; name: string; description: string; billing_rate: number; status: ProjectStatus }) => {
    setEditingId(p.id);
    setFormName(p.name);
    setFormDesc(p.description);
    setFormRate(String(Number(p.billing_rate) ?? p.billing_rate));
    setFormStatus(p.status);
    setShowForm(true);
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="btn-primary"
          >
            New project
          </button>
        )}
      </div>

      {showForm && isAdmin && (
        <div className="card mb-6 p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            {editingId ? "Edit project" : "Create project"}
          </h2>
          <form
            onSubmit={editingId ? handleUpdate : handleCreate}
            className="mt-4 grid gap-4 sm:grid-cols-2"
          >
            <div>
              <label className="label">Name</label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="input mt-1"
                required
              />
            </div>
            <div>
              <label className="label">Billing rate (per hour)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formRate}
                onChange={(e) => setFormRate(e.target.value)}
                className="input mt-1"
                required={!editingId}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                className="input mt-1 min-h-[80px]"
                rows={3}
              />
            </div>
            <div>
              <label className="label">Status</label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as ProjectStatus)}
                className="input mt-1"
              >
                {(Object.keys(STATUS_LABELS) as ProjectStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2 sm:col-span-2">
              <button type="submit" disabled={mutating} className="btn-primary">
                {editingId ? "Update" : "Create"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-slate-500">Loading projects…</div>
      ) : projects.length === 0 ? (
        <div className="card p-8 text-center text-slate-500">
          No projects yet. {isAdmin && "Create one above."}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <li key={p.id} className="card overflow-hidden">
              <Link
                href={`/projects/${p.id}`}
                className="block p-4 hover:bg-slate-50"
              >
                <h3 className="font-semibold text-slate-900">{p.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                  {p.description || "—"}
                </p>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                    {STATUS_LABELS[p.status]}
                  </span>
                  <span className="text-slate-600">
                    ${Number(p.billing_rate) ?? p.billing_rate}/hr
                  </span>
                </div>
              </Link>
              {isAdmin && (
                <div className="flex border-t border-slate-100 px-4 py-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      startEdit(p);
                    }}
                    className="btn-secondary mr-2 text-sm"
                  >
                    Edit
                  </button>
                  {p.status !== "archived" && (
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.preventDefault();
                        if (confirm("Archive this project?")) {
                          await archiveProject(p.id);
                        }
                      }}
                      className="btn-danger text-sm"
                    >
                      Archive
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
