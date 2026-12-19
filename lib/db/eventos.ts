import { sql } from "./sql";

// v1 handles one event per installation (docs/REQUISITOS.md, section 1.2).

export type EventoPublico = { nome: string; organizador: string | null };

/** What the login screen may show before anyone signs in: group name and organizer's name. */
export async function eventoPublico(): Promise<EventoPublico | null> {
  const [linha] = await sql`
    select e.nome, (
      select p.nome from participante p where p.evento_id = e.id and p.organizador
    ) as organizador
    from evento e
    order by e.criado_em
    limit 1
  `;
  return linha ? { nome: linha.nome, organizador: linha.organizador } : null;
}
