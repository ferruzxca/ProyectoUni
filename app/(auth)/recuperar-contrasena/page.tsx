import { RequestResetForm } from "@/src/components/forms/request-reset-form";

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
          Recuperación
        </p>
        <h2 className="text-4xl font-semibold">Recuperar contraseña</h2>
        <p className="text-sm leading-7 text-[var(--color-ink-muted)]">
          Si el correo existe en el sistema, generaremos un enlace temporal de recuperación.
        </p>
      </div>
      <RequestResetForm />
    </div>
  );
}
