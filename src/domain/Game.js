import { NotFoundError, ValidationError } from './errors.js';
import { PersonName } from './valueObjects/PersonName.js';

export const MIN_PARTICIPANTS = 3;
export const MAX_PARTICIPANTS = 50;

/**
 * Aggregate root. Protege las reglas del sorteo:
 *  - entre 3 y 50 participantes con nombres distintos
 *  - nadie se regala a sí mismo
 *  - cada persona recibe regalo de exactamente una persona
 */
export class Game {
  constructor({ id, name, adminToken, participants, createdAt }) {
    this.id = id;
    this.name = name instanceof PersonName ? name : new PersonName(name, 'El nombre del juego');
    this.adminToken = adminToken;
    this.participants = participants;
    this.createdAt = createdAt;
    this.#assertInvariants();
  }

  #assertInvariants() {
    const list = this.participants;
    if (list.length < MIN_PARTICIPANTS || list.length > MAX_PARTICIPANTS) {
      throw new ValidationError(
        `Se necesitan entre ${MIN_PARTICIPANTS} y ${MAX_PARTICIPANTS} participantes.`
      );
    }
    const names = new Set(list.map((p) => p.name.key));
    if (names.size !== list.length) {
      throw new ValidationError('Hay nombres repetidos. Usen nombres distintos (ej. "Ana R." y "Ana M.").');
    }
    const ids = new Set(list.map((p) => p.id));
    const receivers = new Set(list.map((p) => p.receiverId));
    if (receivers.size !== list.length || [...receivers].some((r) => !ids.has(r))) {
      throw new ValidationError('El sorteo no es válido: alguien recibe dos regalos o no recibe ninguno.');
    }
    if (list.some((p) => p.receiverId === p.id)) {
      throw new ValidationError('El sorteo no es válido: alguien se tocó a sí mismo.');
    }
  }

  participantByToken(token) {
    const found = this.participants.find((p) => p.token === token);
    if (!found) throw new NotFoundError('Enlace no válido.');
    return found;
  }

  /** La persona abre su enlace: devuelve a quién le regala y registra que ya lo vio. */
  reveal(token, at) {
    const giver = this.participantByToken(token);
    const receiver = this.participants.find((p) => p.id === giver.receiverId);
    giver.markRevealed(at);
    return { giver, receiver };
  }
}
