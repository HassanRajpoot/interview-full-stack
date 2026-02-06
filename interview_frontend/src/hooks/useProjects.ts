"use client";

import { useCallback, useState } from "react";
import { api } from "@/lib/api";
import type {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
} from "@/types";

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api<Project[]>("/projects");
      setProjects(Array.isArray(data) ? data : []);
      return data;
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to fetch projects";
      setError(message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    projects,
    loading,
    error,
    fetchProjects,
  };
}

export function useProject(id: string | null) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProject = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api<Project>(`/projects/${id}`);
      setProject(data);
      return data;
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to fetch project";
      setError(message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [id]);

  return {
    project,
    loading,
    error,
    fetchProject,
  };
}

export function useProjectMutations(onSuccess?: () => void) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createProject = useCallback(
    async (input: CreateProjectInput) => {
      setLoading(true);
      setError(null);
      try {
        const data = await api<Project>("/projects", {
          method: "POST",
          body: JSON.stringify(input),
        });
        onSuccess?.();
        return data;
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Failed to create project";
        setError(message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [onSuccess]
  );

  const updateProject = useCallback(
    async (id: string, input: UpdateProjectInput) => {
      setLoading(true);
      setError(null);
      try {
        const data = await api<Project>(`/projects/${id}`, {
          method: "PATCH",
          body: JSON.stringify(input),
        });
        onSuccess?.();
        return data;
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Failed to update project";
        setError(message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [onSuccess]
  );

  const archiveProject = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        await api(`/projects/${id}/archive`, { method: "POST" });
        onSuccess?.();
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Failed to archive project";
        setError(message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [onSuccess]
  );

  return {
    createProject,
    updateProject,
    archiveProject,
    loading,
    error,
  };
}
