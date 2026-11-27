const GUEST_ONLY = new Set(["/login", "/cadastro"]);

/** Caminho interno seguro para voltar depois do login. Fora disso, a home. */
export function safeNextPath(value: unknown): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") return "/";

  const path = raw.trim();
  if (path.length === 0 || path.length > 2048) return "/";
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    return "/";
  }
  if (path.includes("://") || path.includes("\0")) return "/";

  const pathname = path.split(/[?#]/, 1)[0] ?? path;
  const normalized =
    pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (GUEST_ONLY.has(normalized)) return "/";

  return path;
}

export function authHref(path: "/login" | "/cadastro", next: string): string {
  if (next === "/") return path;
  return `${path}?next=${encodeURIComponent(next)}`;
}
