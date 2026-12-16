import { randomInt } from 'node:crypto';

/** Implementa el puerto Random con aleatoriedad criptográfica (Fisher-Yates). */
export class CryptoRandom {
  shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
}
