export function PremiumBadge({ small = false }: { small?: boolean }) {
  return (
    <span className={small ? "badge badge-xs" : "badge"}>Premium</span>
  );
}
