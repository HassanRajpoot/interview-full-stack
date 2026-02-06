// Auth
export type Role = "admin" | "employee";

export interface User {
  id: string;
  email: string;
  role: Role;
  name?: string;
}

export interface AuthTokens {
  accessToken: string;
  user: User;
}

// Projects
export type ProjectStatus = "active" | "completed" | "archived";

export interface Project {
  id: string;
  name: string;
  description: string;
  billing_rate: number;
  status: ProjectStatus;
  created_at: string;
}

export interface CreateProjectInput {
  name: string;
  description: string;
  billing_rate: number;
  status?: ProjectStatus;
}

export interface UpdateProjectInput extends Partial<CreateProjectInput> {}

// Time logs
export type TimeLogStatus = "todo" | "in-progress" | "done";

export interface TimeLog {
  id: string;
  project_id: string;
  user_id: string;
  hours: number;
  notes: string;
  log_date: string;
  status: TimeLogStatus;
  created_at: string;
}

export interface CreateTimeLogInput {
  project_id: string;
  hours: number;
  notes: string;
  log_date: string;
  status?: TimeLogStatus;
}

export interface UpdateTimeLogInput {
  hours?: number;
  notes?: string;
  log_date?: string;
  status?: TimeLogStatus;
}

// Billing summary
export interface BillingSummary {
  total_hours: number;
  total_amount: number;
  hours_by_user: Array<{ user_id: string; user_name?: string; hours: number }>;
  hours_by_date: Array<{ date: string; hours: number }>;
}
