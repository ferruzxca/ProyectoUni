import { cn } from "@/src/lib/utils";

export function Progress({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const normalized = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div
      className={cn(
        "h-3 w-full overflow-hidden rounded-full bg-[var(--color-surface-strong)]",
        className,
      )}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]"
        style={{ width: `${normalized}%` }}
      />
    </div>
  );
}
