import { cookies } from "next/headers";
import {
  bloqueado,
  descreverAparelho,
  entrarSchema,
  expiracaoSessao,
  ipDaRequisicao,
  MENSAGENS,
  novoToken,
  sha256,
} from "@/lib/acesso";
import { opcoesCookie } from "@/lib/auth";
import { hmacCodigo } from "@/lib/codigo";
import { COOKIE_SESSAO } from "@/lib/cookie";
import { buscarPorCodigoHmac, registrarAcesso } from "@/lib/db/participantes";
import { criarSessao } from "@/lib/db/sessoes";
import { contarFalhasRecentes, registrarTentativa } from "@/lib/db/tentativas";

// POST /api/entrar { codigo } → session cookie (RF01–RF05, section 10).
// The code is never logged or stored; only its HMAC is compared.

export async function POST(request: Request) {
  const ipHash = sha256(ipDaRequisicao(request.headers));

  if (bloqueado(await contarFalhasRecentes(ipHash))) {
    return Response.json({ erro: MENSAGENS.bloqueado }, { status: 429 });
  }

  const corpo = await request.json().catch(() => null);
  const entrada = entrarSchema.safeParse(corpo);
  if (!entrada.success) {
    return Response.json({ erro: MENSAGENS.faltamDigitos }, { status: 400 });
  }

  const participante = await buscarPorCodigoHmac(
    hmacCodigo(entrada.data.codigo),
  );
  if (!participante) {
    await registrarTentativa(ipHash, false);
    return Response.json({ erro: MENSAGENS.naoExiste }, { status: 401 });
  }

  await registrarTentativa(ipHash, true);

  const userAgent = request.headers.get("user-agent");
  const token = novoToken();
  const expiraEm = expiracaoSessao(participante.data_troca);
  await criarSessao(sha256(token), participante.id, expiraEm, userAgent);
  await registrarAcesso(participante.id, descreverAparelho(userAgent));

  (await cookies()).set(COOKIE_SESSAO, token, opcoesCookie(expiraEm));
  return Response.json({ ok: true });
}
