import { buildContainer } from './container.js';
import { createApp } from './interfaces/http/createApp.js';

const port = Number(process.env.PORT) || 3000;
const container = await buildContainer({ databaseUrl: process.env.DATABASE_URL });

createApp(container).listen(port, () => {
  console.log(`🎄 Amigo secreto escuchando en el puerto ${port}`);
});
