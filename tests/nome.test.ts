import { describe, expect, it } from "vitest";
import { normalizarNome } from "../lib/nome";

describe("normalizarNome", () => {
  it("removes accents and case", () => {
    expect(normalizarNome("Vó Lúcia")).toBe("vo lucia");
    expect(normalizarNome("MÃE")).toBe("mae");
  });

  it("trims and collapses spaces", () => {
    expect(normalizarNome("  Tio   Beto ")).toBe("tio beto");
  });

  it("treats spelling variants as the same name", () => {
    expect(normalizarNome("Vó  Lúcia")).toBe(normalizarNome("vo lucia"));
  });
});
