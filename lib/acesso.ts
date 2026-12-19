import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";

// Pure rules for access (RF01–RF06, section 10). No database, no Next.js: easy to test.

export const LIMITE_ERROS = 5;
export const JANELA_BLOQUEIO_MINUTOS = 15;
export const DIAS_SESSAO_APOS_TROCA = 30;
const DIAS_SESSAO_MINIMO = 7;
const DIA_MS = 24 * 60 * 60 * 1000;

export const MENSAGENS = {
  faltamDigitos: "Faltam dígitos no código.",
  naoExiste: "Esse código não existe. Confira a mensagem que você recebeu.",
  bloqueado: "Muitas tentativas erradas. Espere 15 minutos e tente de novo.",
  erroInesperado: "Não deu para entrar agora. Tente de novo em instantes.",
} as const;

export const entrarSchema = z.object({
  codigo: z.string().regex(/^\d{6}$/),
});

export function sha256(valor: string): string {
  return createHash("sha256").update(valor).digest("hex");
}

/** Random session token for the cookie. Only its SHA-256 goes to the database. */
export function novoToken(): string {
  return randomBytes(32).toString("base64url");
}

/** RF05: valid until 30 days after the exchange, and never less than a week from now. */
export function expiracaoSessao(dataTroca: Date, agora = new Date()): Date {
  const aposTroca = dataTroca.getTime() + DIAS_SESSAO_APOS_TROCA * DIA_MS;
  const minimo = agora.getTime() + DIAS_SESSAO_MINIMO * DIA_MS;
  return new Date(Math.max(aposTroca, minimo));
}

export function bloqueado(falhasRecentes: number): boolean {
  return falhasRecentes >= LIMITE_ERROS;
}

/** Client IP behind Vercel's proxy: the first address in x-forwarded-for. */
export function ipDaRequisicao(headers: Headers): string {
  const encaminhado = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return encaminhado || headers.get("x-real-ip")?.trim() || "desconhecido";
}

/** Short device label shown to the participant (section 10), e.g. "iPhone · Safari". */
export function descreverAparelho(userAgent: string | null): string {
  const ua = userAgent ?? "";
  const sistema = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android"
        : /Windows/.test(ua)
          ? "Windows"
          : /Mac OS X|Macintosh/.test(ua)
            ? "Mac"
            : /Linux/.test(ua)
              ? "Linux"
              : "Aparelho";
  const navegador = /SamsungBrowser/.test(ua)
    ? "Samsung Internet"
    : /Edg\//.test(ua)
      ? "Edge"
      : /Firefox|FxiOS/.test(ua)
        ? "Firefox"
        : /Chrome|CriOS/.test(ua)
          ? "Chrome"
          : /Safari/.test(ua)
            ? "Safari"
            : "navegador";
  return `${sistema} · ${navegador}`;
}
