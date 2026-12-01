import { configureAuth, type AuthError } from "../../vendor/ward/ward-auth-react.js";

const API_BASE = import.meta.env.VITE_API_URL ?? "/prm-api";

export const authClient = configureAuth({ basePath: `${API_BASE}/auth` });

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export interface PrmUser {
  id: string;
  username: string;
  isAdmin: boolean;
}

export function browserPath(pathname: string, search = ""): string {
  return `${BASE}${pathname}${search}`;
}

export function safeNext(next: string | null): { browser: string; router: string } {
  const home = { browser: `${BASE}/`, router: "/" };
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return home;
  if (BASE && next !== BASE && !next.startsWith(`${BASE}/`) && !next.startsWith(`${BASE}?`)) return home;
  const router = next.slice(BASE.length) || "/";
  if (/^\/(login|register)(\/|\?|$)/.test(router)) return home;
  return { browser: next, router };
}

export function loginPath(next?: string): string {
  return next ? `/login?next=${encodeURIComponent(next)}` : "/login";
}

export function registerPath(next?: string): string {
  return next ? `/register?next=${encodeURIComponent(next)}` : "/register";
}

export function authErrorKey(error: AuthError | null | undefined): string | null {
  if (!error) return null;
  const known = new Set([
    "invalid_credentials",
    "too_many_attempts",
    "invalid_username",
    "password_too_short",
    "password_too_long",
    "username_taken",
    "network",
    "access_denied",
    "ward_unavailable",
    "ward_misconfigured",
    "ward_session_ended",
    "invalid_callback",
    "already_linked",
    "ward_account_in_use",
    "ward_account_mismatch",
    "not_linked",
    "no_local_password",
    "reauthentication_required",
    "unauthorized",
  ]);
  return `authError.${known.has(error.code) ? error.code : "unknown"}`;
}
