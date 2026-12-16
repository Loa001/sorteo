import { NotFoundError } from '../domain/errors.js';

/** Caso de uso: una persona abre su enlace y ve solo a quién le regala. */
export class RevealAssignment {
  constructor({ games, clock }) {
    this.games = games;
    this.clock = clock;
  }

  async execute({ token }) {
    const game = await this.games.findByParticipantToken(token);
    if (!game) throw new NotFoundError('Enlace no válido.');

    const { giver, receiver } = game.reveal(token, this.clock.now());
    await this.games.markRevealed(giver.id, giver.revealedAt);

    return {
      gameName: game.name.value,
      giver: giver.name.value,
      receiver: receiver.name.value,
    };
  }
}
