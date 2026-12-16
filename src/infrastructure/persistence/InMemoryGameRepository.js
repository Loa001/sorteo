/** Implementación en memoria del puerto GameRepository: para pruebas y desarrollo sin base de datos. */
export class InMemoryGameRepository {
  #games = new Map();

  async save(game) {
    this.#games.set(game.id, game);
  }

  async findByAdminToken(adminToken) {
    return [...this.#games.values()].find((g) => g.adminToken === adminToken) ?? null;
  }

  async findByParticipantToken(token) {
    return [...this.#games.values()].find((g) => g.participants.some((p) => p.token === token)) ?? null;
  }

  async markRevealed(participantId, at) {
    for (const game of this.#games.values()) {
      const p = game.participants.find((x) => x.id === participantId);
      if (p) p.markRevealed(at);
    }
  }
}
