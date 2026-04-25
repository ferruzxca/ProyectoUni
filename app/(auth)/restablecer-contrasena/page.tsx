import { ResetPasswordForm } from "@/src/components/forms/reset-password-form";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const token = typeof params.token === "string" ? params.token : "";

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
          Restablecer
        </p>
        <h2 className="text-4xl font-semibold">Define una nueva contraseña</h2>
        <p className="text-sm leading-7 text-[var(--color-ink-muted)]">
          Usa una contraseña robusta y no la compartas con terceros.
        </p>
      </div>
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
          El enlace de recuperación es inválido.
        </p>
      )}
    </div>
  );
}
