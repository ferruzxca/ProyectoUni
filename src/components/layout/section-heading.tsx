import { Badge } from "@/src/components/ui/badge";

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="space-y-3">
      {eyebrow ? <Badge>{eyebrow}</Badge> : null}
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold tracking-tight text-[var(--color-ink)] md:text-4xl">
          {title}
        </h2>
        {description ? (
          <p className="max-w-3xl text-base leading-8 text-[var(--color-ink-muted)]">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
