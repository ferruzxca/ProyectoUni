"use client";

import { useActionState } from "react";
import { resetPasswordAction, type FormState } from "@/src/modules/auth/actions";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";

const initialState: FormState = {};

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <div className="space-y-2">
        <label className="text-sm font-semibold">Nueva contraseña</label>
        <Input name="password" type="password" required />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-semibold">Confirmar contraseña</label>
        <Input name="confirmPassword" type="password" required />
      </div>
      {state.error ? (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
          {state.error}
        </p>
      ) : null}
      <Button className="w-full" type="submit" disabled={pending}>
        {pending ? "Actualizando..." : "Restablecer contraseña"}
      </Button>
    </form>
  );
}
