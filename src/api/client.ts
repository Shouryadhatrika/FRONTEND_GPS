import { API_BASE, TOKEN_KEY, USER_KEY } from "@/utils/constants"

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

function handleUnauthorized() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  if (window.location.pathname !== "/login") {
    window.location.href = "/login"
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE"
  body?: unknown
  params?: Record<string, string | number | undefined | "">
  /** When the network/backend is unavailable, return this instead of throwing. */
  fallback?: () => unknown
  /** Skip attaching the auth header (used by login). */
  noAuth?: boolean
  signal?: AbortSignal
}

function buildUrl(path: string, params?: RequestOptions["params"]): string {
  const url = new URL(API_BASE.replace(/\/$/, "") + path, window.location.origin)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") url.searchParams.set(k, String(v))
    })
  }
  // If API_BASE is absolute, URL() with origin still respects the absolute base.
  return API_BASE.startsWith("http") ? absolute(path, params) : url.toString()
}

function absolute(path: string, params?: RequestOptions["params"]): string {
  const base = API_BASE.replace(/\/$/, "")
  const qs = new URLSearchParams()
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") qs.set(k, String(v))
    })
  }
  const query = qs.toString()
  return `${base}${path}${query ? `?${query}` : ""}`
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, params, fallback, noAuth, signal } = options
  const url = buildUrl(path, params)

  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (!noAuth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })

    if (res.status === 401) {
      handleUnauthorized()
      throw new ApiError("Unauthorized", 401)
    }
    if (!res.ok) {
      throw new ApiError(`Request failed (${res.status})`, res.status)
    }
    return (await res.json()) as T
  } catch (err) {
    // 401 must always propagate even if a fallback exists.
    if (err instanceof ApiError && err.status === 401) throw err

    if (fallback) {
      // Backend unreachable in preview: serve mock data.
      await new Promise((r) => setTimeout(r, 350))
      return fallback() as T
    }
    throw err
  }
}
