import { Card, CardDescription, CardTitle } from "@/src/components/ui/card";

export function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string | number;
  description?: string;
}) {
  return (
    <Card className="gradient-border overflow-hidden">
      <CardDescription>{label}</CardDescription>
      <CardTitle className="mt-3 text-4xl">{value}</CardTitle>
      {description ? (
        <p className="mt-3 text-sm text-[var(--color-ink-muted)]">{description}</p>
      ) : null}
    </Card>
  );
}
