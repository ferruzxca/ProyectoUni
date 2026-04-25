import { RoleSlug } from "@prisma/client";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "@/src/lib/db";
import { env } from "@/src/lib/env";
import { verifyPassword } from "@/src/lib/hash";
import { consumeRateLimit } from "@/src/lib/rate-limit";
import { roleDashboardRoute } from "@/src/lib/navigation";
import { ensureBootstrapAdmin } from "@/src/server/services/bootstrap-service";

export const authOptions: NextAuthOptions = {
  secret: env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/iniciar-sesion",
  },
  providers: [
    CredentialsProvider({
      name: "Credenciales",
      credentials: {
        email: { label: "Correo", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.toLowerCase().trim();
        const password = credentials?.password ?? "";

        if (!email || !password) {
          throw new Error("Ingresa correo y contraseña.");
        }

        await ensureBootstrapAdmin();

        const rate = consumeRateLimit(`auth:${email}`, 8, 5 * 60 * 1000);
        if (!rate.allowed) {
          throw new Error("Demasiados intentos. Espera unos minutos.");
        }

        const user = await db.user.findUnique({
          where: { email },
          include: { role: true },
        });

        if (!user || user.status !== "ACTIVE") {
          throw new Error("Tu cuenta no está disponible.");
        }

        const validPassword = await verifyPassword(password, user.passwordHash);
        if (!validPassword) {
          throw new Error("Correo o contraseña incorrectos.");
        }

        await db.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role.slug as RoleSlug,
          firstName: user.firstName,
          lastName: user.lastName,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.firstName = token.firstName;
        session.user.lastName = token.lastName;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      }

      if (url.startsWith(baseUrl)) {
        return url;
      }

      return baseUrl;
    },
  },
  events: {
    async signIn({ user }) {
      if (user.role) {
        const defaultRoute = roleDashboardRoute(user.role as RoleSlug);
        await db.notification.create({
          data: {
            userId: user.id,
            type: "INFO",
            title: "Sesión iniciada",
            body: "Bienvenido de nuevo a la plataforma.",
            linkUrl: defaultRoute,
          },
        });
      }
    },
  },
};
