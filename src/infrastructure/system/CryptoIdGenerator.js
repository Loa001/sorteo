import { randomBytes, randomUUID } from 'node:crypto';

/** Implementa el puerto IdGenerator. Los tokens llevan 128 bits: imposibles de adivinar. */
export class CryptoIdGenerator {
  id() {
    return randomUUID();
  }

  token() {
    return randomBytes(16).toString('hex');
  }
}
