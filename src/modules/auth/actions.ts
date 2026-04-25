"use server";

import { redirect } from "next/navigation";
import { passwordResetRequestSchema, passwordResetSchema, registerSchema } from "@/src/modules/auth/validators";
import { createPasswordResetRequest, registerStudent, resetPasswordFromToken } from "@/src/server/services/user-service";

export type FormState = {
  error?: string;
  success?: string;
};

export async function registerStudentAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    password: formData.get("password"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Datos inválidos.",
    };
  }

  try {
    await registerStudent(parsed.data);
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "No fue posible registrar la cuenta.",
    };
  }

  redirect("/iniciar-sesion?registered=1");
}

export async function requestPasswordResetAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = passwordResetRequestSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Correo inválido.",
    };
  }

  await createPasswordResetRequest(parsed.data.email);
  return {
    success: "Si el correo existe, enviamos un enlace de recuperación.",
  };
}

export async function resetPasswordAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = passwordResetSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "No fue posible restablecer la contraseña.",
    };
  }

  try {
    await resetPasswordFromToken({
      token: parsed.data.token,
      password: parsed.data.password,
    });
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "No fue posible restablecer la contraseña.",
    };
  }

  redirect("/iniciar-sesion?reset=1");
}
