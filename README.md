# 🎄 Sorteo de Amigo Secreto

Cada persona abre **su propio enlace privado** y ve solo a quién le regala. Quien organiza ve los enlaces y quién ya abrió el suyo, pero nunca los resultados.

## Cómo funciona
1. El organizador escribe los nombres y pulsa **Hacer el sorteo**.
2. El servidor mezcla a todos y forma un solo círculo (cada uno regala al siguiente): nadie se toca a sí mismo y nadie recibe dos regalos.
3. El organizador manda a cada persona su enlace (botón de WhatsApp incluido).
4. Cada quien abre su enlace, toca el regalo y descubre a su amigo secreto.

## Arquitectura (DDD)
```
src/
  domain/          Reglas del negocio puras (sin Express ni Postgres)
    Game.js          Aggregate root: protege las invariantes del sorteo
    Participant.js   Entidad
    valueObjects/    PersonName
    services/        DrawService (el sorteo)
    ports.js         Contratos: GameRepository, Random, IdGenerator, Clock
  application/     Casos de uso: CreateGame, GetAdminView, RevealAssignment
  infrastructure/  Implementaciones: Postgres (Neon), memoria, crypto, reloj
  interfaces/http/ Express: traduce HTTP a casos de uso
  container.js     Composition root (único lugar que conoce las clases concretas)
public/            Interfaz navideña (HTML + CSS + JS sin frameworks)
test/              Pruebas del dominio y de punta a punta
```
SOLID: cada clase tiene una sola razón de cambio (S); se agregan repositorios sin tocar los casos de uso (O); las implementaciones cumplen los mismos contratos (L); los puertos son pequeños (I); el núcleo depende de abstracciones, no de Postgres ni de Express (D).

## Correr en local
```bash
npm install
npm test
npm start            # sin DATABASE_URL usa memoria; abre http://localhost:3000
```
Para usar Neon, copia `.env.example` a `.env`, pega tu cadena de conexión y arranca con `node --env-file=.env src/server.js`.

## Desplegar en Render + Neon
1. En [neon.tech](https://neon.tech) crea un proyecto y copia la **connection string**.
2. En [Render](https://render.com) crea un **Blueprint** desde este repositorio (usa `render.yaml`).
3. Cuando lo pida, pega la cadena de Neon como `DATABASE_URL`.
4. Las tablas se crean solas en el primer arranque.

> En el plan gratis, Render duerme el servicio tras un rato sin uso: la primera visita puede tardar ~30 segundos.
