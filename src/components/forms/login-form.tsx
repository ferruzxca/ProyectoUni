"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const response = await signIn("credentials", {
      email,
      password,
      callbackUrl: callbackUrl || "/alumno",
      redirect: false,
    });

    setPending(false);

    if (response?.error) {
      setError(response.error);
      return;
    }

    window.location.href = response?.url || callbackUrl || "/alumno";
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label className="text-sm font-semibold">Correo electrónico</label>
        <Input name="email" type="email" placeholder="tu@correo.com" required />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-semibold">Contraseña</label>
        <Input name="password" type="password" placeholder="********" required />
      </div>
      {error ? (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Ingresando..." : "Entrar al sistema"}
      </Button>
    </form>
  );
}
