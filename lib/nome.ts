/**
 * Value for participante.nome_normalizado (RF07): lowercase, no accents, single spaces.
 * "Vó  Lúcia" and "vo lucia" are the same person.
 */
export function normalizarNome(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}
