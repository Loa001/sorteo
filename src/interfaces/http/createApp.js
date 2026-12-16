import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { DomainError, NotFoundError, ValidationError } from '../../domain/errors.js';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../public');

/** Capa de interfaz: traduce HTTP a casos de uso. No contiene reglas de negocio. */
export function createApp({ createGame, getAdminView, revealAssignment }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '20kb' }));
  app.use((_req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY',
      // Los resultados nunca deben quedar guardados en cachés.
      'Cache-Control': 'no-store',
    });
    next();
  });

  app.get('/health', (_req, res) => res.json({ ok: true }));

  const route = (handler) => (req, res, next) => Promise.resolve(handler(req, res)).catch(next);

  app.post('/api/games', route(async (req, res) => {
    const view = await createGame.execute({
      name: req.body?.name,
      participantNames: req.body?.participants,
    });
    res.status(201).json(view);
  }));

  app.get('/api/admin/:adminToken', route(async (req, res) => {
    res.json(await getAdminView.execute({ adminToken: req.params.adminToken }));
  }));

  // POST porque abrir el enlace registra que la persona ya vio su resultado.
  app.post('/api/reveal/:token', route(async (req, res) => {
    res.json(await revealAssignment.execute({ token: req.params.token }));
  }));

  app.use(express.static(publicDir, { index: 'index.html' }));
  app.get(['/g/:token', '/admin/:token'], (_req, res) => res.sendFile(path.join(publicDir, 'index.html')));

  app.use((error, _req, res, _next) => {
    if (error instanceof ValidationError) return res.status(400).json({ error: error.message });
    if (error instanceof NotFoundError) return res.status(404).json({ error: error.message });
    if (error instanceof DomainError) return res.status(422).json({ error: error.message });
    if (error?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Datos no válidos.' });
    console.error(error);
    res.status(500).json({ error: 'Algo salió mal. Inténtalo de nuevo.' });
  });

  return app;
}
