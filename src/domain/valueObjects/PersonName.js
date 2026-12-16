import { ValidationError } from '../errors.js';

const MAX_LENGTH = 40;

/** Value object: nombre de una persona (o del juego), ya limpio y validado. */
export class PersonName {
  #value;

  constructor(raw, label = 'El nombre') {
    const value = String(raw ?? '').trim().replace(/\s+/g, ' ');
    if (!value) throw new ValidationError(`${label} no puede estar vacío.`);
    if (value.length > MAX_LENGTH) {
      throw new ValidationError(`${label} no puede pasar de ${MAX_LENGTH} letras.`);
    }
    this.#value = value;
  }

  get value() {
    return this.#value;
  }

  /** Dos nombres son iguales si coinciden sin importar mayúsculas ni tildes. */
  get key() {
    return this.#value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  toString() {
    return this.#value;
  }
}
