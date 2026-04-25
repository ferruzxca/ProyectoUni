import { describe, expect, it } from "vitest";
import { rowsToCsv } from "@/src/lib/csv";

describe("rowsToCsv", () => {
  it("convierte filas a CSV escapando comillas", () => {
    const csv = rowsToCsv([
      { nombre: 'Ana "QA"', activo: true },
      { nombre: "Luis", activo: false },
    ]);

    expect(csv).toContain('"Ana ""QA"""');
    expect(csv.split("\n")).toHaveLength(3);
  });
});
