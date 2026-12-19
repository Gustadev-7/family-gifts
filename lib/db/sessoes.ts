import type { Sessao } from "../types";
import { sql } from "./sql";

export async function criarSessao(
  tokenHash: string,
  participanteId: string,
  expiraEm: Date,
  userAgent: string | null,
): Promise<void> {
  await sql`
    insert into sessao (token_hash, participante_id, expira_em, user_agent)
    values (${tokenHash}, ${participanteId}, ${expiraEm}, ${userAgent?.slice(0, 200) ?? null})
  `;
}

export async function buscarSessao(tokenHash: string): Promise<Sessao | null> {
  const [linha] = await sql`
    select
      p.id, p.nome, p.organizador, p.ultimo_acesso_em, p.ultimo_aparelho,
      e.id as evento_id, e.nome as evento_nome, e.tipo_troca,
      e.valor_maximo::float8 as valor_maximo, e.data_sorteio::text as data_sorteio,
      e.data_troca, e.sorteado_em
    from sessao s
    join participante p on p.id = s.participante_id
    join evento e on e.id = p.evento_id
    where s.token_hash = ${tokenHash} and s.expira_em > now()
  `;
  if (!linha) return null;
  return {
    participante: {
      id: linha.id,
      nome: linha.nome,
      organizador: linha.organizador,
      ultimo_acesso_em: linha.ultimo_acesso_em,
      ultimo_aparelho: linha.ultimo_aparelho,
    },
    evento: {
      id: linha.evento_id,
      nome: linha.evento_nome,
      tipo_troca: linha.tipo_troca,
      valor_maximo: linha.valor_maximo,
      data_sorteio: linha.data_sorteio,
      data_troca: linha.data_troca,
      sorteado_em: linha.sorteado_em,
    },
  };
}

export async function apagarSessao(tokenHash: string): Promise<void> {
  await sql`delete from sessao where token_hash = ${tokenHash}`;
}

/** RF13: "Gerar outro código" ends every open session of the participant. */
export async function apagarSessoesDe(participanteId: string): Promise<void> {
  await sql`delete from sessao where participante_id = ${participanteId}`;
}
