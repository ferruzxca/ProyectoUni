"use client";

import { useActionState } from "react";
import { requestPasswordResetAction, type FormState } from "@/src/modules/auth/actions";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";

const initialState: FormState = {};

export function RequestResetForm() {
  const [state, action, pending] = useActionState(
    requestPasswordResetAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-semibold">Correo electrónico</label>
        <Input name="email" type="email" placeholder="tu@correo.com" required />
      </div>
      {state.error ? (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          {state.success}
        </p>
      ) : null}
      <Button className="w-full" type="submit" disabled={pending}>
        {pending ? "Enviando..." : "Enviar enlace de recuperación"}
      </Button>
    </form>
  );
}
