import postgres from "postgres";

// Supabase Transaction pooler (port 6543): serverless-friendly, no prepared statements.
// See docs/REQUISITOS.md, section 13.4.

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
  });
}

export const sql = (g.__sql ??= createSql());
