import { cn } from "@/src/lib/utils";

export function DataTable({
  headers,
  rows,
  className,
}: {
  headers: string[];
  rows: Array<Array<React.ReactNode>>;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface-elevated)]",
        className,
      )}
    >
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--color-surface-strong)] text-left text-[var(--color-ink-muted)]">
            <tr>
              {headers.map((header) => (
                <th key={header} className="px-4 py-3 font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={index}
                className="border-t border-[var(--color-border)] text-[var(--color-ink)]"
              >
                {row.map((cell, cellIndex) => (
                  <td key={`${index}-${cellIndex}`} className="px-4 py-3 align-top">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
