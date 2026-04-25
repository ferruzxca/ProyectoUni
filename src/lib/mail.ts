import nodemailer from "nodemailer";
import { env } from "@/src/lib/env";
import { logger } from "@/src/lib/logger";

function getTransporter() {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASSWORD) {
    return null;
  }

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASSWORD,
    },
  });
}

export async function sendPasswordResetEmail(input: {
  to: string;
  name: string;
  resetUrl: string;
}) {
  const transporter = getTransporter();

  if (!transporter) {
    logger.info(
      {
        to: input.to,
        resetUrl: input.resetUrl,
      },
      "SMTP no configurado, se omite el envío real del correo",
    );
    return;
  }

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: input.to,
    subject: "Restablece tu contraseña",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #172033;">
        <h2>Restablecer contraseña</h2>
        <p>Hola ${input.name},</p>
        <p>Recibimos una solicitud para restablecer tu contraseña.</p>
        <p>
          <a href="${input.resetUrl}" style="background:#035a4b;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;display:inline-block">
            Restablecer contraseña
          </a>
        </p>
        <p>Si tú no hiciste esta solicitud, ignora este mensaje.</p>
      </div>
    `,
  });
}
