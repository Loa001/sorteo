import { NotFoundError } from '../domain/errors.js';
import { toAdminView } from './CreateGame.js';

/** Caso de uso: el organizador vuelve a ver los enlaces y quién ya abrió el suyo. */
export class GetAdminView {
  constructor({ games }) {
    this.games = games;
  }

  async execute({ adminToken }) {
    const game = await this.games.findByAdminToken(adminToken);
    if (!game) throw new NotFoundError('No encontramos ese juego.');
    return toAdminView(game);
  }
}
