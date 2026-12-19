import { JANELA_BLOQUEIO_MINUTOS } from "../acesso";
import { sql } from "./sql";

// Login attempts per IP (stored as SHA-256 of the IP, never the IP itself).

export async function contarFalhasRecentes(ipHash: string): Promise<number> {
  const [{ total }] = await sql`
    select count(*)::int as total from tentativa_login
    where ip_hash = ${ipHash} and not sucesso
      and quando > now() - make_interval(mins => ${JANELA_BLOQUEIO_MINUTOS})
  `;
  return total;
}

export async function registrarTentativa(
  ipHash: string,
  sucesso: boolean,
): Promise<void> {
  await sql`insert into tentativa_login (ip_hash, sucesso) values (${ipHash}, ${sucesso})`;
}
