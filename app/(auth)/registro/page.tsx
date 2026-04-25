import Link from "next/link";
import { RegisterForm } from "@/src/components/forms/register-form";

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
          Registro
        </p>
        <h2 className="text-4xl font-semibold">Crea tu cuenta como estudiante</h2>
        <p className="text-sm leading-7 text-[var(--color-ink-muted)]">
          El registro público está habilitado para estudiantes. Profesores y administradores se gestionan internamente.
        </p>
      </div>
      <RegisterForm />
      <p className="text-sm text-[var(--color-ink-muted)]">
        ¿Ya tienes cuenta?{" "}
        <Link href="/iniciar-sesion" className="font-semibold text-[var(--color-primary)]">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
