export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

/** Primeira letra de cada extremo do nome. Um único nome usa as duas primeiras. */
export function nameInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) {
    return Array.from(parts[0]).slice(0, 2).join("").toLocaleUpperCase("pt-BR");
  }

  const first = Array.from(parts[0])[0] ?? "";
  const last = Array.from(parts[parts.length - 1])[0] ?? "";
  return `${first}${last}`.toLocaleUpperCase("pt-BR");
}

export function givenName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

const INITIALS_COLORS = [
  "bg-primary text-primary-content",
  "bg-secondary text-secondary-content",
  "bg-accent text-accent-content",
  "bg-neutral text-neutral-content",
  "bg-info text-info-content",
  "bg-success text-success-content",
] as const;

/** Cor do círculo das iniciais. A mesma pessoa tem sempre a mesma cor. */
export function initialsColor(id: number): (typeof INITIALS_COLORS)[number] {
  return INITIALS_COLORS[Math.abs(id) % INITIALS_COLORS.length];
}

export function countLabel(
  count: number,
  singular: string,
  plural: string,
): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
