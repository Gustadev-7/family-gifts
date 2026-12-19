import postgres from "postgres";

// Supabase Transaction pooler (port 6543): serverless-friendly, no prepared statements.
// See docs/REQUISITOS.md, section 13.4.
//
// The connection is created on first use, not on import, so `next build` works
// without DATABASE_URL (CI has none).

const g = globalThis as unknown as { __sql?: postgres.Sql };

function createSql(): postgres.Sql {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.",
    );
  }
  return postgres(url, {
    prepare: false, // required by the pooler in transaction mode
    max: 1, // one connection per function instance
    idle_timeout: 20, // close idle connections after 20 s
    connect_timeout: 10,
    // Fail fast instead of hanging: with max: 1, one stuck query would
    // otherwise block every request behind it (postgres.js waits forever by default).
    query_timeout: 15,
    queue_timeout: 15,
  });
}

function getSql(): postgres.Sql {
  return (g.__sql ??= createSql());
}

/** Use as `sql\`select …\`` or `sql.begin(…)`, like a regular postgres.js instance. */
export const sql = new Proxy((() => {}) as unknown as postgres.Sql, {
  apply: (_alvo, _this, args) =>
    Reflect.apply(
      getSql() as unknown as (...a: unknown[]) => unknown,
      undefined,
      args,
    ),
  get: (_alvo, prop) => {
    const real = getSql();
    const valor = Reflect.get(real, prop, real);
    return typeof valor === "function" ? valor.bind(real) : valor;
  },
});
