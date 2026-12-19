import { randomInt } from "node:crypto";

// Draw as a single chain A → B → C → … → A (docs/REQUISITOS.md, section 7).
// Pure function: no database, easy to test. Runs only on the server.

export const MIN_PARTICIPANTES = 3;
const MAX_TENTATIVAS = 5000;

export type Par = { quem_da: string; quem_recebe: string };

export class SorteioImpossivelError extends Error {
  constructor(
    readonly motivo: "poucos_participantes" | "restricoes",
    message: string,
  ) {
    super(message);
    this.name = "SorteioImpossivelError";
  }
}

function embaralhar<T>(itens: readonly T[]): T[] {
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/**
 * @param ids participant ids
 * @param restricoes pairs that can't draw each other, in either direction
 * @returns one pair per participant, forming a single chain
 */
export function sortear(
  ids: readonly string[],
  restricoes: readonly (readonly [string, string])[] = [],
): Par[] {
  const unicos = [...new Set(ids)];
  if (unicos.length < MIN_PARTICIPANTES) {
    throw new SorteioImpossivelError(
      "poucos_participantes",
      `A draw needs at least ${MIN_PARTICIPANTES} participants.`,
    );
  }

  const proibidos = new Set<string>();
  for (const [a, b] of restricoes) {
    proibidos.add(`${a}|${b}`);
    proibidos.add(`${b}|${a}`);
  }

  for (let tentativa = 0; tentativa < MAX_TENTATIVAS; tentativa++) {
    const ordem = embaralhar(unicos);
    const pares = ordem.map((quem_da, i) => ({
      quem_da,
      quem_recebe: ordem[(i + 1) % ordem.length],
    }));
    if (pares.every((p) => !proibidos.has(`${p.quem_da}|${p.quem_recebe}`))) {
      return pares;
    }
  }

  throw new SorteioImpossivelError(
    "restricoes",
    "No draw satisfies these restrictions.",
  );
}

/** The chain starting at `inicio`, following who gives to whom (used by the reveal screen). */
export function correnteAPartirDe(
  pares: readonly Par[],
  inicio: string,
): Par[] {
  const porQuemDa = new Map(pares.map((p) => [p.quem_da, p]));
  const corrente: Par[] = [];
  let atual = porQuemDa.get(inicio);
  while (atual && corrente.length < pares.length) {
    corrente.push(atual);
    atual = porQuemDa.get(atual.quem_recebe);
    if (atual?.quem_da === inicio) break;
  }
  return corrente;
}
