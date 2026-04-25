import { describe, expect, it } from "vitest";
import { slugify } from "@/src/lib/utils";

describe("utils", () => {
  it("slugify elimina acentos y normaliza espacios", () => {
    expect(slugify("Arquitectura Cloud Segura")).toBe("arquitectura-cloud-segura");
    expect(slugify("Liderazgo ágil y ejecución")).toBe("liderazgo-agil-y-ejecucion");
  });
});
