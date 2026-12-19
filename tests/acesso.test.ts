import { describe, expect, it } from "vitest";
import {
  bloqueado,
  descreverAparelho,
  entrarSchema,
  expiracaoSessao,
  ipDaRequisicao,
  LIMITE_ERROS,
  novoToken,
  sha256,
} from "../lib/acesso";

const DIA = 24 * 60 * 60 * 1000;

describe("entrarSchema", () => {
  it("accepts exactly 6 digits", () => {
    expect(entrarSchema.safeParse({ codigo: "482915" }).success).toBe(true);
  });

  it.each([
    { codigo: "12345" },
    { codigo: "1234567" },
    { codigo: "12a456" },
    { codigo: 482915 },
    {},
    null,
  ])("rejects %j", (corpo) => {
    expect(entrarSchema.safeParse(corpo).success).toBe(false);
  });
});

describe("tokens and hashes", () => {
  it("creates long random tokens", () => {
    const a = novoToken();
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(a).not.toBe(novoToken());
  });

  it("hashes to 64 hex characters, without the input", () => {
    const token = novoToken();
    expect(sha256(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(sha256(token)).not.toContain(token);
    expect(sha256(token)).toBe(sha256(token));
  });
});

describe("expiracaoSessao", () => {
  const agora = new Date("2026-12-18T12:00:00-03:00");

  it("lasts until 30 days after the exchange", () => {
    const troca = new Date("2026-12-24T20:00:00-03:00");
    expect(expiracaoSessao(troca, agora).getTime()).toBe(
      troca.getTime() + 30 * DIA,
    );
  });

  it("lasts at least a week when the exchange is long past", () => {
    const troca = new Date("2025-12-24T20:00:00-03:00");
    expect(expiracaoSessao(troca, agora).getTime()).toBe(
      agora.getTime() + 7 * DIA,
    );
  });
});

describe("bloqueado", () => {
  it(`blocks from ${LIMITE_ERROS} recent failures`, () => {
    expect(bloqueado(LIMITE_ERROS - 1)).toBe(false);
    expect(bloqueado(LIMITE_ERROS)).toBe(true);
  });
});

describe("ipDaRequisicao", () => {
  it("takes the first x-forwarded-for address", () => {
    expect(
      ipDaRequisicao(
        new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }),
      ),
    ).toBe("203.0.113.7");
  });

  it("falls back to x-real-ip, then a fixed value", () => {
    expect(ipDaRequisicao(new Headers({ "x-real-ip": "203.0.113.9" }))).toBe(
      "203.0.113.9",
    );
    expect(ipDaRequisicao(new Headers())).toBe("desconhecido");
  });
});

describe("descreverAparelho", () => {
  it.each([
    [
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
      "iPhone · Safari",
    ],
    [
      "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0 Mobile Safari/537.36",
      "Android · Samsung Internet",
    ],
    [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      "Windows · Chrome",
    ],
    [null, "Aparelho · navegador"],
  ])("%s → %s", (ua, esperado) => {
    expect(descreverAparelho(ua)).toBe(esperado);
  });
});
