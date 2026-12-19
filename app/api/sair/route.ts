import { encerrarSessao } from "@/lib/auth";

// POST /api/sair → ends this device's session (RF06).

export async function POST() {
  await encerrarSessao();
  return Response.json({ ok: true });
}
