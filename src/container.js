import pg from 'pg';
import { CreateGame } from './application/CreateGame.js';
import { GetAdminView } from './application/GetAdminView.js';
import { RevealAssignment } from './application/RevealAssignment.js';
import { DrawService } from './domain/services/DrawService.js';
import { InMemoryGameRepository } from './infrastructure/persistence/InMemoryGameRepository.js';
import { PostgresGameRepository } from './infrastructure/persistence/PostgresGameRepository.js';
import { migrate } from './infrastructure/persistence/schema.js';
import { CryptoIdGenerator } from './infrastructure/system/CryptoIdGenerator.js';
import { CryptoRandom } from './infrastructure/system/CryptoRandom.js';
import { SystemClock } from './infrastructure/system/SystemClock.js';

/** Composition root: el único lugar que conoce las implementaciones concretas. */
export async function buildContainer({ databaseUrl, games } = {}) {
  let repository = games;

  if (!repository && databaseUrl) {
    const pool = new pg.Pool({ connectionString: databaseUrl, max: 5 });
    await migrate(pool);
    repository = new PostgresGameRepository(pool);
  }
  if (!repository) {
    console.warn('⚠️  Sin DATABASE_URL: usando memoria (se borra al reiniciar). Solo para pruebas.');
    repository = new InMemoryGameRepository();
  }

  const clock = new SystemClock();
  const ids = new CryptoIdGenerator();
  const drawService = new DrawService(new CryptoRandom());

  return {
    createGame: new CreateGame({ games: repository, drawService, ids, clock }),
    getAdminView: new GetAdminView({ games: repository }),
    revealAssignment: new RevealAssignment({ games: repository, clock }),
  };
}
