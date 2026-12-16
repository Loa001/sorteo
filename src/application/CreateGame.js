import { Game } from '../domain/Game.js';
import { Participant } from '../domain/Participant.js';
import { PersonName } from '../domain/valueObjects/PersonName.js';

/** Caso de uso: el organizador crea el juego y se hace el sorteo. */
export class CreateGame {
  constructor({ games, drawService, ids, clock }) {
    this.games = games;
    this.drawService = drawService;
    this.ids = ids;
    this.clock = clock;
  }

  async execute({ name, participantNames }) {
    const draft = (participantNames ?? []).map((n) => ({
      id: this.ids.id(),
      name: new PersonName(n),
      token: this.ids.token(),
    }));
    const assignments = this.drawService.draw(draft.map((p) => p.id));
    const participants = draft.map((p) => new Participant({ ...p, receiverId: assignments.get(p.id) }));

    const game = new Game({
      id: this.ids.id(),
      name,
      adminToken: this.ids.token(),
      participants,
      createdAt: this.clock.now(),
    });
    await this.games.save(game);
    return toAdminView(game);
  }
}

/** Vista para el organizador: enlaces y quién ya abrió, pero nunca los resultados. */
export function toAdminView(game) {
  return {
    name: game.name.value,
    adminToken: game.adminToken,
    participants: game.participants.map((p) => ({
      name: p.name.value,
      token: p.token,
      revealed: p.hasRevealed,
    })),
  };
}
