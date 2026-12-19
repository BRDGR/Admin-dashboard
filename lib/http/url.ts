export function withSearchParams(
  basePath: string,
  params: Record<string, string | number | boolean | undefined | null>
): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      sp.set(k, String(v));
    }
  }
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/**
 * Validates that a post-login redirect target is strictly an internal app path
 * (blocks protocol-relative `//`, backslashes, external schemes, and `/login` loops).
 */
export function sanitizeInternalRedirectPath(
  raw?: string | null
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return null;
  if (/[\r\n\0]/.test(trimmed)) return null;
  if (trimmed === "/login" || trimmed.startsWith("/login?")) return null;
  return trimmed;
}

export function buildLoginUrl(options?: {
  nextPath?: string | null;
  reason?: "idle" | "expired" | "unauthorized";
}): string {
  const safeNext = sanitizeInternalRedirectPath(options?.nextPath);
  return withSearchParams("/login", {
    reason: options?.reason,
    next: safeNext,
  });
}
