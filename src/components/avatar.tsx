import { initialsColor, nameInitials } from "@/libs/format";

export function Avatar({ id, name }: { id: number; name: string }) {
  return (
    <span className="avatar avatar-placeholder" aria-hidden="true">
      <span
        className={`mask mask-circle flex! h-8 w-8 shrink-0 items-center justify-center text-sm font-semibold ${initialsColor(id)}`}
      >
        {nameInitials(name)}
      </span>
    </span>
  );
}
