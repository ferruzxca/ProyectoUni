import Link from "next/link";
import { LoginForm } from "@/src/components/forms/login-form";

export default async function SignInPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const callbackUrl =
    typeof params.callbackUrl === "string" ? params.callbackUrl : undefined;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
          Acceso
        </p>
        <h2 className="text-4xl font-semibold">Inicia sesión</h2>
        <p className="text-sm leading-7 text-[var(--color-ink-muted)]">
          Accede al panel que corresponde a tu rol dentro de la plataforma.
        </p>
      </div>
      {params.registered ? (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          Cuenta creada correctamente. Ahora puedes iniciar sesión.
        </p>
      ) : null}
      {params.reset ? (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          Contraseña actualizada. Inicia sesión con tus nuevas credenciales.
        </p>
      ) : null}
      <LoginForm callbackUrl={callbackUrl} />
      <div className="flex items-center justify-between text-sm">
        <Link href="/recuperar-contrasena" className="font-semibold text-[var(--color-primary)]">
          Recuperar contraseña
        </Link>
        <Link href="/registro" className="font-semibold text-[var(--color-primary)]">
          Crear cuenta
        </Link>
      </div>
    </div>
  );
}
