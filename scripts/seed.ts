// Development seed: one event with the fictional family from the prototype.
// Run with `npm run seed`. Prints each participant's access code once.
//
// Safety: refuses to run if the database has any event other than the fictional one,
// so it can never touch the real family's data.

import postgres from "postgres";
import { gerarCodigo, hmacCodigo } from "../lib/codigo";
import { normalizarNome } from "../lib/nome";

const NOME_EVENTO = "Família Silva";

type Preferencia = {
  gosta_chocolate: "sim" | "pouco" | "nao";
  alternativa?: string;
  tipos?: string[];
  marcas?: string[];
  favorito?: string;
  nao_quer?: string[];
  alergias?: string[];
  desejos?: { titulo: string; link?: string }[];
  tam_camisa?: string;
  tam_calca?: string;
  tam_calcado?: string;
  dica?: string;
};

type Pessoa = {
  nome: string;
  organizador?: boolean;
  codigo_enviado?: boolean;
  preferencia?: Preferencia;
};

const PESSOAS: Pessoa[] = [
  {
    nome: "Você",
    organizador: true,
    codigo_enviado: true,
    preferencia: {
      gosta_chocolate: "sim",
      tipos: ["Meio amargo", "Com castanhas"],
      marcas: ["Lindt", "Cacau Show"],
      favorito: "Lindt 70% e bombom Ouro Branco",
      nao_quer: ["Branco"],
      desejos: [{ titulo: "Livro de receitas" }],
      tam_camisa: "M",
      tam_calca: "42",
      tam_calcado: "41",
    },
  },
  {
    nome: "Vó Lúcia",
    codigo_enviado: true,
    preferencia: {
      gosta_chocolate: "sim",
      tipos: ["Ao leite", "Trufado"],
      marcas: ["Kopenhagen", "Garoto"],
      favorito: "Língua de gato",
      nao_quer: ["70% cacau ou mais"],
      tam_camisa: "G",
      tam_calcado: "37",
      dica: "Gosto quando vem numa caixinha bonita.",
    },
  },
  {
    nome: "Tio Beto",
    codigo_enviado: true,
    preferencia: {
      gosta_chocolate: "sim",
      tipos: ["Ao leite", "Crocante"],
      marcas: ["Nestlé", "Lacta"],
      favorito: "KitKat e Bis, sem frescura",
      nao_quer: ["Recheado"],
      tam_camisa: "GG",
      tam_calca: "46",
      tam_calcado: "43",
    },
  },
  {
    nome: "Tia Carla",
    codigo_enviado: true,
    preferencia: {
      gosta_chocolate: "sim",
      tipos: ["Sem açúcar", "Meio amargo"],
      marcas: ["Brasil Cacau"],
      nao_quer: ["Branco", "Recheado"],
      alergias: ["Amendoim"],
      tam_camisa: "P",
      tam_calca: "38",
      tam_calcado: "36",
      dica: "Sou alérgica a amendoim de verdade, confere o rótulo.",
    },
  },
  { nome: "Lucas" },
  {
    nome: "Ana",
    codigo_enviado: true,
    preferencia: {
      gosta_chocolate: "nao",
      alternativa:
        "Não sou de chocolate. Um vinho rosé ou um kit de chás seria perfeito.",
      alergias: ["Lactose"],
      tam_camisa: "M",
      tam_calca: "40",
      tam_calcado: "38",
    },
  },
  { nome: "Pai" },
  {
    nome: "Mãe",
    codigo_enviado: true,
    preferencia: {
      gosta_chocolate: "sim",
      tipos: ["Branco", "Recheado", "Ao leite"],
      marcas: ["Cacau Show", "Ferrero"],
      favorito: "Ferrero Rocher, sempre",
      tam_camisa: "M",
      tam_calca: "40",
      tam_calcado: "37",
    },
  },
];

// Pairs that can't draw each other (couples), in both directions.
const RESTRICOES: [string, string][] = [
  ["Pai", "Mãe"],
  ["Tio Beto", "Tia Carla"],
];

async function main() {
  const url = process.env.DATABASE_URL_DIRECT;
  if (!url) throw new Error("DATABASE_URL_DIRECT is not set in .env.local.");
  hmacCodigo("000000"); // fails early if CODIGO_SEGREDO is missing

  const sql = postgres(url, { max: 1, onnotice: false });

  try {
    const outros =
      await sql`select nome from evento where nome <> ${NOME_EVENTO}`;
    if (outros.length > 0) {
      throw new Error(
        `This database has other events (${outros.length}). The seed only runs on a development database.`,
      );
    }

    const codigos = new Map<string, string>();
    const usados = new Set<string>();
    for (const pessoa of PESSOAS) {
      let codigo = gerarCodigo();
      while (usados.has(codigo)) codigo = gerarCodigo();
      usados.add(codigo);
      codigos.set(pessoa.nome, codigo);
    }

    await sql.begin(async (tx) => {
      await tx`delete from evento where nome = ${NOME_EVENTO}`;

      const [evento] = await tx`
        insert into evento (nome, tipo_troca, valor_maximo, data_sorteio, data_troca)
        values (${NOME_EVENTO}, 'chocolate', 80, '2026-12-20', '2026-12-24T20:00:00-03:00')
        returning id
      `;

      const ids = new Map<string, string>();
      for (const pessoa of PESSOAS) {
        const [participante] = await tx`
          insert into participante
            (evento_id, nome, nome_normalizado, codigo_hmac, codigo_enviado, organizador)
          values (
            ${evento.id}, ${pessoa.nome}, ${normalizarNome(pessoa.nome)},
            ${hmacCodigo(codigos.get(pessoa.nome)!)},
            ${pessoa.codigo_enviado ?? false}, ${pessoa.organizador ?? false}
          )
          returning id
        `;
        ids.set(pessoa.nome, participante.id);

        const p = pessoa.preferencia;
        if (p) {
          await tx`
            insert into preferencia
              (participante_id, gosta_chocolate, alternativa, tipos, marcas, favorito,
               nao_quer, alergias, desejos, tam_camisa, tam_calca, tam_calcado, dica)
            values (
              ${participante.id}, ${p.gosta_chocolate}, ${p.alternativa ?? null},
              ${p.tipos ?? []}::text[], ${p.marcas ?? []}::text[], ${p.favorito ?? null},
              ${p.nao_quer ?? []}::text[], ${p.alergias ?? []}::text[],
              ${tx.json(p.desejos ?? [])}, ${p.tam_camisa ?? null}, ${p.tam_calca ?? null},
              ${p.tam_calcado ?? null}, ${p.dica ?? null}
            )
          `;
        }
      }

      for (const [a, b] of RESTRICOES) {
        const idA = ids.get(a)!;
        const idB = ids.get(b)!;
        // check (participante_a < participante_b): let Postgres order the uuids
        await tx`
          insert into restricao (evento_id, participante_a, participante_b)
          values (${evento.id}, least(${idA}::uuid, ${idB}::uuid), greatest(${idA}::uuid, ${idB}::uuid))
        `;
      }
    });

    console.log(
      `\nSeed OK: "${NOME_EVENTO}", ${PESSOAS.length} participants, ${RESTRICOES.length} restrictions.\n`,
    );
    console.log("Access codes (development only):\n");
    for (const pessoa of PESSOAS) {
      const papel = pessoa.organizador ? "  (organizer)" : "";
      console.log(
        `  ${pessoa.nome.padEnd(12)} ${codigos.get(pessoa.nome)}${papel}`,
      );
    }
    console.log("");
  } finally {
    await sql.end();
  }
}

main().catch((erro: unknown) => {
  console.error(
    `\nSeed failed: ${erro instanceof Error ? erro.message : String(erro)}\n`,
  );
  process.exit(1);
});
