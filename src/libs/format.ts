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

/** Cor do círculo das iniciais. Muda a cada dia no fuso de Brasília. */
export function dailyInitialsColor(now = new Date()): (typeof INITIALS_COLORS)[number] {
  const [year, month, day] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(now)
    .split("-")
    .map(Number);

  const dayOfYear = Math.floor(
    (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 86_400_000,
  );

  return INITIALS_COLORS[dayOfYear % INITIALS_COLORS.length];
}

export function countLabel(
  count: number,
  singular: string,
  plural: string,
): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
