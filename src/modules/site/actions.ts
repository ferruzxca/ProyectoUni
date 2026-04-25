"use server";

import { z } from "zod";
import { db } from "@/src/lib/db";
import type { FormState } from "@/src/modules/auth/actions";

const contactSchema = z.object({
  name: z.string().min(2, "Ingresa tu nombre."),
  email: z.string().email("Ingresa un correo válido."),
  message: z.string().min(10, "Describe tu solicitud con más detalle."),
});

export async function submitContactAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "No fue posible enviar el mensaje.",
    };
  }

  await db.contactMessage.create({
    data: parsed.data,
  });

  return {
    success: "Mensaje enviado. El equipo revisará tu solicitud.",
  };
}
