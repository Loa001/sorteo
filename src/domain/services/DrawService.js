import { MIN_PARTICIPANTS } from '../Game.js';
import { ValidationError } from '../errors.js';

/**
 * Servicio de dominio: decide quién le regala a quién.
 * Mezcla a todos y forma un solo círculo (cada uno regala al siguiente).
 * Así nadie se toca a sí mismo, nadie se repite y siempre hay solución.
 *
 * Depende de un puerto `random` con `shuffle(items)` (inversión de dependencias).
 */
export class DrawService {
  #random;

  constructor(random) {
    this.#random = random;
  }

  /** @param {string[]} participantIds @returns {Map<string,string>} giverId -> receiverId */
  draw(participantIds) {
    if (participantIds.length < MIN_PARTICIPANTS) {
      throw new ValidationError(`Se necesitan al menos ${MIN_PARTICIPANTS} participantes.`);
    }
    const circle = this.#random.shuffle(participantIds);
    const result = new Map();
    circle.forEach((giverId, i) => result.set(giverId, circle[(i + 1) % circle.length]));
    return result;
  }
}
