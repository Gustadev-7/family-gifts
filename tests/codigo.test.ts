import { describe, expect, it } from "vitest";
import { codigoTrivial, gerarCodigo, hmacCodigo } from "../lib/codigo";

describe("codigoTrivial", () => {
  it.each([
    "111111",
    "000000",
    "123456",
    "012345",
    "654321",
    "987654",
    "121212",
    "123123",
  ])("rejects %s", (codigo) => {
    expect(codigoTrivial(codigo)).toBe(true);
  });

  it.each(["12345", "1234567", "abcdef", "12 345"])(
    "rejects malformed %s",
    (codigo) => {
      expect(codigoTrivial(codigo)).toBe(true);
    },
  );

  it.each(["482915", "135790", "100200", "908172"])("accepts %s", (codigo) => {
    expect(codigoTrivial(codigo)).toBe(false);
  });
});

describe("gerarCodigo", () => {
  it("always returns 6 digits that are not trivial", () => {
    for (let i = 0; i < 10_000; i++) {
      const codigo = gerarCodigo();
      expect(codigo).toMatch(/^\d{6}$/);
      expect(codigoTrivial(codigo)).toBe(false);
    }
  });

  it("does not repeat itself in practice", () => {
    const codigos = new Set(Array.from({ length: 1000 }, gerarCodigo));
    expect(codigos.size).toBeGreaterThan(990);
  });
});

describe("hmacCodigo", () => {
  const segredo = "test-secret";

  it("returns 64 hex characters", () => {
    expect(hmacCodigo("482915", segredo)).toMatch(/^[0-9a-f]{64}$/);
  });

  it("is deterministic", () => {
    expect(hmacCodigo("482915", segredo)).toBe(hmacCodigo("482915", segredo));
  });

  it("changes with the code and with the secret", () => {
    expect(hmacCodigo("482915", segredo)).not.toBe(
      hmacCodigo("482916", segredo),
    );
    expect(hmacCodigo("482915", segredo)).not.toBe(
      hmacCodigo("482915", "other-secret"),
    );
  });

  it("does not contain the code", () => {
    expect(hmacCodigo("482915", segredo)).not.toContain("482915");
  });

  it("throws without a secret", () => {
    expect(() => hmacCodigo("482915", "")).toThrow(/CODIGO_SEGREDO/);
  });
});
