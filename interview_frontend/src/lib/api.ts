const getBaseUrl = () =>
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const getTokenKey = () =>
  process.env.NEXT_PUBLIC_AUTH_TOKEN_KEY || "auth_token";

/** Extract a user-facing message from API error response (DRF or generic). */
function getErrorMessage(data: unknown): string | null {
  if (data == null || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  if (typeof d.message === "string") return d.message;
  if (d.detail !== undefined)
    return Array.isArray(d.detail) ? d.detail.join(", ") : String(d.detail);
  // Prefer field-specific messages (e.g. "hours") over other keys so we show the real validation text
  const hoursVal = d.hours;
  if (hoursVal !== undefined && hoursVal !== null) {
    const s = Array.isArray(hoursVal) ? String(hoursVal[0]) : String(hoursVal);
    if (s && s !== "[object Object]") return s;
  }
  const firstKey = Object.keys(d)[0];
  const val = firstKey ? d[firstKey] : undefined;
  if (val === undefined) return null;
  return Array.isArray(val) ? String(val[0]) : String(val);
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(getTokenKey());
    if (!raw) return null;
    const data = JSON.parse(raw) as { accessToken?: string };
    return data?.accessToken ?? null;
  } catch {
    return null;
  }
}

export function setToken(accessToken: string, user?: unknown): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    getTokenKey(),
    JSON.stringify({ accessToken, user: user ?? null })
  );
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(getTokenKey());
}

const inFlight = new Map<string, Promise<unknown>>();

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const base = getBaseUrl().replace(/\/$/, "");
  const url = path.startsWith("http") ? path : `${base}${path.startsWith("/") ? "" : "/"}${path}`;
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;

  const method = (options.method || "GET").toUpperCase();
  const isGet = method === "GET" && !options.body;
  const cacheKey = isGet ? url : "";

  async function run(): Promise<T> {
    const res = await fetch(url, { ...options, headers });
    const text = await res.text();
    let data: T;
    try {
      data = text ? (JSON.parse(text) as T) : (undefined as unknown as T);
    } catch {
      throw new Error(res.ok ? text || "Parse error" : text || res.statusText);
    }
    if (!res.ok) {
      const err = new Error(getErrorMessage(data) || res.statusText) as Error & {
        status?: number;
        data?: T;
      };
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  if (cacheKey) {
    let p = inFlight.get(cacheKey) as Promise<T> | undefined;
    if (!p) {
      p = run().finally(() => inFlight.delete(cacheKey));
      inFlight.set(cacheKey, p);
    }
    return p;
  }
  return run();
}
