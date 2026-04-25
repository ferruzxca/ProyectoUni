import { describe, expect, it } from "vitest";
import { hasRole, hasRouteAccess } from "@/src/lib/rbac";

describe("rbac", () => {
  it("permite un rol autorizado", () => {
    expect(hasRole("STUDENT", ["STUDENT"])).toBe(true);
  });

  it("bloquea un rol no autorizado", () => {
    expect(hasRole("TEACHER", ["STUDENT"])).toBe(false);
  });

  it("resuelve acceso por prefijo de ruta", () => {
    expect(hasRouteAccess("/admin/usuarios", "SUPER_ADMIN")).toBe(true);
    expect(hasRouteAccess("/admin/usuarios", "TEACHER")).toBe(false);
  });
});
