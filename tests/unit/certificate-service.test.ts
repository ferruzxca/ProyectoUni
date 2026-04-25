import { describe, expect, it, vi } from "vitest";

vi.mock("@/src/lib/db", () => ({
  db: {},
}));

vi.mock("@/src/lib/storage", () => ({
  uploadBuffer: vi.fn(),
}));

describe("certificate-service", () => {
  it("genera un folio con prefijo y fragmento del enrollment", async () => {
    const { buildCertificateFolio } = await import(
      "@/src/server/services/certificate-service"
    );
    const folio = buildCertificateFolio("abcd1234efgh");
    expect(folio).toMatch(/^CERT-\d{4}-34EFGH$/);
  }, 15000);
});
