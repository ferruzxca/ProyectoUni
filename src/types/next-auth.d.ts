import type { DefaultSession } from "next-auth";
import type { RoleSlug } from "@/src/lib/rbac";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: RoleSlug;
      firstName: string;
      lastName: string;
    };
  }

  interface User {
    role: RoleSlug;
    firstName: string;
    lastName: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: RoleSlug;
    firstName: string;
    lastName: string;
  }
}
