import { z } from "zod";

export const registerSchema = z.object({
  firstName: z.string().min(2, "El nombre es obligatorio."),
  lastName: z.string().min(2, "El apellido es obligatorio."),
  email: z.string().email("Correo inválido."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
  phone: z.string().optional(),
});

export const passwordResetRequestSchema = z.object({
  email: z.string().email("Correo inválido."),
});

export const passwordResetSchema = z
  .object({
    token: z.string().min(10),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden.",
  });
