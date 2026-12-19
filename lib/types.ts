// Shared types between server and screens. Domain names match the database.

export type TipoTroca = "chocolate" | "presente" | "ambos";

export type Evento = {
  id: string;
  nome: string;
  tipo_troca: TipoTroca;
  valor_maximo: number;
  data_sorteio: string | null; // YYYY-MM-DD
  data_troca: Date;
  sorteado_em: Date | null;
};

export type ParticipanteLogado = {
  id: string;
  nome: string;
  organizador: boolean;
  ultimo_acesso_em: Date | null;
  ultimo_aparelho: string | null;
};

export type Sessao = {
  participante: ParticipanteLogado;
  evento: Evento;
};
