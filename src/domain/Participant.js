import { PersonName } from './valueObjects/PersonName.js';

export class Participant {
  constructor({ id, name, token, receiverId, revealedAt = null }) {
    this.id = id;
    this.name = name instanceof PersonName ? name : new PersonName(name);
    this.token = token;
    this.receiverId = receiverId;
    this.revealedAt = revealedAt;
  }

  get hasRevealed() {
    return this.revealedAt !== null;
  }

  markRevealed(at) {
    if (this.revealedAt === null) this.revealedAt = at;
  }
}
