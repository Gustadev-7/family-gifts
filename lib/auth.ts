import { cookies } from "next/headers";
import { cache } from "react";
import { sha256 } from "./acesso";
import { COOKIE_SESSAO } from "./cookie";
import { apagarSessao, buscarSessao } from "./db/sessoes";
import type { Sessao } from "./types";

// Server-only session helpers. All access control goes through getSessao().

export function opcoesCookie(expiraEm: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires: expiraEm,
  };
}

/** The signed-in participant and their event, or null. Cached per request. */
export const getSessao = cache(async (): Promise<Sessao | null> => {
  const token = (await cookies()).get(COOKIE_SESSAO)?.value;
  if (!token) return null;
  return buscarSessao(sha256(token));
});

/** Ends the session of this device. Only in Route Handlers or Server Functions. */
export async function encerrarSessao(): Promise<void> {
  const loja = await cookies();
  const token = loja.get(COOKIE_SESSAO)?.value;
  if (token) await apagarSessao(sha256(token));
  loja.delete(COOKIE_SESSAO);
}
