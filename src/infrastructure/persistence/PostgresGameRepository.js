import { Game } from '../../domain/Game.js';
import { Participant } from '../../domain/Participant.js';

/** Implementa el puerto GameRepository sobre Postgres (Neon). */
export class PostgresGameRepository {
  #pool;

  constructor(pool) {
    this.#pool = pool;
  }

  async save(game) {
    const client = await this.#pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        'INSERT INTO games (id, name, admin_token, created_at) VALUES ($1, $2, $3, $4)',
        [game.id, game.name.value, game.adminToken, game.createdAt]
      );
      for (const [position, p] of game.participants.entries()) {
        await client.query(
          `INSERT INTO participants (id, game_id, position, name, token, receiver_id, revealed_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [p.id, game.id, position, p.name.value, p.token, p.receiverId, p.revealedAt]
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async findByAdminToken(adminToken) {
    const { rows } = await this.#pool.query('SELECT * FROM games WHERE admin_token = $1', [adminToken]);
    return rows[0] ? this.#hydrate(rows[0]) : null;
  }

  async findByParticipantToken(token) {
    const { rows } = await this.#pool.query(
      `SELECT g.* FROM games g JOIN participants p ON p.game_id = g.id WHERE p.token = $1`,
      [token]
    );
    return rows[0] ? this.#hydrate(rows[0]) : null;
  }

  async markRevealed(participantId, at) {
    await this.#pool.query(
      'UPDATE participants SET revealed_at = COALESCE(revealed_at, $2) WHERE id = $1',
      [participantId, at]
    );
  }

  async #hydrate(gameRow) {
    const { rows } = await this.#pool.query(
      'SELECT * FROM participants WHERE game_id = $1 ORDER BY position',
      [gameRow.id]
    );
    return new Game({
      id: gameRow.id,
      name: gameRow.name,
      adminToken: gameRow.admin_token,
      createdAt: gameRow.created_at,
      participants: rows.map(
        (r) =>
          new Participant({
            id: r.id,
            name: r.name,
            token: r.token,
            receiverId: r.receiver_id,
            revealedAt: r.revealed_at,
          })
      ),
    });
  }
}
