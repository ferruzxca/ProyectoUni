import Link from "next/link";
import { Button } from "@/src/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-shell flex min-h-[60vh] items-center justify-center py-20">
      <div className="panel-surface max-w-xl rounded-[36px] p-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
          404
        </p>
        <h1 className="mt-3 text-4xl font-semibold">La página solicitada no existe</h1>
        <p className="mt-4 text-sm leading-7 text-[var(--color-ink-muted)]">
          Revisa la ruta o vuelve al inicio para continuar navegando.
        </p>
        <Link href="/" className="mt-6 inline-flex">
          <Button>Volver al inicio</Button>
        </Link>
      </div>
    </div>
  );
}
