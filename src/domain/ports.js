/**
 * Puertos (contratos) que el dominio y la aplicación necesitan.
 * La infraestructura los implementa; así el núcleo no conoce Postgres, Express ni crypto.
 *
 * @typedef {Object} GameRepository
 * @property {(game: import('./Game.js').Game) => Promise<void>} save
 * @property {(adminToken: string) => Promise<import('./Game.js').Game|null>} findByAdminToken
 * @property {(token: string) => Promise<import('./Game.js').Game|null>} findByParticipantToken
 * @property {(participantId: string, at: Date) => Promise<void>} markRevealed
 *
 * @typedef {Object} Random
 * @property {<T>(items: T[]) => T[]} shuffle  devuelve una copia mezclada
 *
 * @typedef {Object} IdGenerator
 * @property {() => string} id      identificador único
 * @property {() => string} token   token secreto imposible de adivinar
 *
 * @typedef {Object} Clock
 * @property {() => Date} now
 */
export {};
