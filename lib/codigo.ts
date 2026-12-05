import { createHmac, randomInt } from "node:crypto";

// Access codes (RF01, RF02): 6 random digits from a CSPRNG, never stored.
// The database keeps only HMAC-SHA256(code, CODIGO_SEGREDO).

export const CODIGO_TAMANHO = 6;

/** True for codes that are easy to guess: 111111, 123456, 654321, 121212, 123123... */
export function codigoTrivial(codigo: string): boolean {
  if (!/^\d{6}$/.test(codigo)) return true;

  const digitos = [...codigo].map(Number);
  const passos = digitos.slice(1).map((d, i) => d - digitos[i]);
  const passoConstante = passos.every((p) => p === passos[0]);
  if (passoConstante && Math.abs(passos[0]) <= 1) return true; // 111111, 123456, 654321

  if (codigo.slice(0, 2).repeat(3) === codigo) return true; // 121212
  if (codigo.slice(0, 3).repeat(2) === codigo) return true; // 123123

  return false;
}

export function gerarCodigo(): string {
  for (;;) {
    const codigo = String(randomInt(0, 10 ** CODIGO_TAMANHO)).padStart(
      CODIGO_TAMANHO,
      "0",
    );
    if (!codigoTrivial(codigo)) return codigo;
  }
}

export function hmacCodigo(
  codigo: string,
  segredo = process.env.CODIGO_SEGREDO,
): string {
  if (!segredo) {
    throw new Error(
      "CODIGO_SEGREDO is not set. Copy .env.example to .env.local and fill it in.",
    );
  }
  return createHmac("sha256", segredo).update(codigo).digest("hex");
}
