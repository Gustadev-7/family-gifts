import { sql } from "./sql";

export type ParticipanteParaLogin = { id: string; data_troca: Date };

export async function buscarPorCodigoHmac(
  codigoHmac: string,
): Promise<ParticipanteParaLogin | null> {
  const [linha] = await sql`
    select p.id, e.data_troca
    from participante p
    join evento e on e.id = p.evento_id
    where p.codigo_hmac = ${codigoHmac}
  `;
  return linha ? { id: linha.id, data_troca: linha.data_troca } : null;
}

export async function registrarAcesso(
  participanteId: string,
  aparelho: string,
): Promise<void> {
  await sql`
    update participante
    set ultimo_acesso_em = now(), ultimo_aparelho = ${aparelho.slice(0, 80)}
    where id = ${participanteId}
  `;
}
