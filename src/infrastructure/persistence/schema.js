/** Crea las tablas si no existen (idempotente: se puede correr en cada arranque). */
export async function migrate(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS games (
      id          UUID PRIMARY KEY,
      name        TEXT        NOT NULL,
      admin_token TEXT        NOT NULL UNIQUE,
      created_at  TIMESTAMPTZ NOT NULL
    );

    CREATE TABLE IF NOT EXISTS participants (
      id          UUID PRIMARY KEY,
      game_id     UUID        NOT NULL REFERENCES games(id) ON DELETE CASCADE,
      position    INTEGER     NOT NULL,
      name        TEXT        NOT NULL,
      token       TEXT        NOT NULL UNIQUE,
      receiver_id UUID        NOT NULL,
      revealed_at TIMESTAMPTZ
    );

    CREATE INDEX IF NOT EXISTS participants_game_idx ON participants (game_id, position);
  `);
}
