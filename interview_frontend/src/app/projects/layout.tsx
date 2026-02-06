"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/hooks";
import Link from "next/link";

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-50">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link href="/projects" className="text-lg font-semibold text-slate-900">
              Billing & Time
            </Link>
            <nav className="flex items-center gap-4">
              <Link
                href="/projects"
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Projects
              </Link>
              <ProjectsLayoutLogout />
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </AuthGuard>
  );
}

function ProjectsLayoutLogout() {
  const { user, logout } = useAuth();
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-slate-500">
        {user?.email}
        {user?.role === "admin" && (
          <span className="ml-1 rounded bg-primary-100 px-1.5 py-0.5 text-xs text-primary-700">
            Admin
          </span>
        )}
      </span>
      <button
        type="button"
        onClick={() => logout()}
        className="btn-secondary text-sm"
      >
        Log out
      </button>
    </div>
  );
}
