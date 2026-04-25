"use client";

import { useActionState } from "react";
import { registerStudentAction, type FormState } from "@/src/modules/auth/actions";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";

const initialState: FormState = {};

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerStudentAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-semibold">Nombre</label>
          <Input name="firstName" placeholder="Lucía" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold">Apellido</label>
          <Input name="lastName" placeholder="Martínez" required />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-semibold">Correo electrónico</label>
        <Input name="email" type="email" placeholder="lucia@empresa.com" required />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-semibold">Contraseña</label>
          <Input name="password" type="password" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold">Teléfono</label>
          <Input name="phone" placeholder="+52 555 000 0000" />
        </div>
      </div>
      {state.error ? (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
          {state.error}
        </p>
      ) : null}
      <Button className="w-full" type="submit" disabled={pending}>
        {pending ? "Creando cuenta..." : "Crear cuenta"}
      </Button>
    </form>
  );
}
