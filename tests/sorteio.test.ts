import { describe, expect, it } from "vitest";
import {
  correnteAPartirDe,
  type Par,
  SorteioImpossivelError,
  sortear,
} from "../lib/sorteio";

const FAMILIA = [
  "Você",
  "Vó Lúcia",
  "Tio Beto",
  "Tia Carla",
  "Lucas",
  "Ana",
  "Pai",
  "Mãe",
];
const CASAIS: [string, string][] = [
  ["Pai", "Mãe"],
  ["Tio Beto", "Tia Carla"],
];

function formaCorrenteUnica(pares: Par[], ids: string[]): boolean {
  const recebe = new Map(pares.map((p) => [p.quem_da, p.quem_recebe]));
  const visitados = new Set<string>();
  let atual = ids[0];
  for (let i = 0; i < ids.length; i++) {
    visitados.add(atual);
    atual = recebe.get(atual)!;
  }
  return atual === ids[0] && visitados.size === ids.length;
}

describe("sortear", () => {
  it("1000 draws: one pair each, single chain, no self, no reciprocal, couples apart", () => {
    for (let i = 0; i < 1000; i++) {
      const pares = sortear(FAMILIA, CASAIS);

      expect(pares).toHaveLength(FAMILIA.length);
      expect(new Set(pares.map((p) => p.quem_da)).size).toBe(FAMILIA.length);
      expect(new Set(pares.map((p) => p.quem_recebe)).size).toBe(
        FAMILIA.length,
      );
      expect(formaCorrenteUnica(pares, FAMILIA)).toBe(true);

      const recebe = new Map(pares.map((p) => [p.quem_da, p.quem_recebe]));
      for (const { quem_da, quem_recebe } of pares) {
        expect(quem_recebe).not.toBe(quem_da);
        expect(recebe.get(quem_recebe)).not.toBe(quem_da);
      }
      for (const [a, b] of CASAIS) {
        expect(recebe.get(a)).not.toBe(b);
        expect(recebe.get(b)).not.toBe(a);
      }
    }
  });

  it("varies between draws", () => {
    const resultados = new Set(
      Array.from({ length: 50 }, () =>
        sortear(FAMILIA)
          .map((p) => `${p.quem_da}>${p.quem_recebe}`)
          .sort()
          .join(","),
      ),
    );
    expect(resultados.size).toBeGreaterThan(1);
  });

  it("works with exactly 3 people", () => {
    const pares = sortear(["A", "B", "C"]);
    expect(formaCorrenteUnica(pares, ["A", "B", "C"])).toBe(true);
  });

  it("rejects fewer than 3 people", () => {
    expect(() => sortear(["A", "B"])).toThrow(SorteioImpossivelError);
    expect(() => sortear(["A", "A", "B"])).toThrow(SorteioImpossivelError);
  });

  it("fails when the restrictions make it impossible", () => {
    // With 3 people everyone is next to everyone in the chain.
    try {
      sortear(["A", "B", "C"], [["A", "B"]]);
      expect.unreachable();
    } catch (erro) {
      expect(erro).toBeInstanceOf(SorteioImpossivelError);
      expect((erro as SorteioImpossivelError).motivo).toBe("restricoes");
    }
  });

  it("ignores restrictions with unknown ids", () => {
    expect(() => sortear(["A", "B", "C"], [["A", "Z"]])).not.toThrow();
  });
});

describe("correnteAPartirDe", () => {
  it("follows the chain from the chosen person through everyone", () => {
    const pares = sortear(FAMILIA, CASAIS);
    const corrente = correnteAPartirDe(pares, "Ana");

    expect(corrente).toHaveLength(FAMILIA.length);
    expect(corrente[0].quem_da).toBe("Ana");
    for (let i = 1; i < corrente.length; i++) {
      expect(corrente[i].quem_da).toBe(corrente[i - 1].quem_recebe);
    }
    expect(corrente.at(-1)!.quem_recebe).toBe("Ana");
  });

  it("returns nothing for someone outside the draw", () => {
    expect(correnteAPartirDe(sortear(FAMILIA), "Ninguém")).toEqual([]);
  });
});
