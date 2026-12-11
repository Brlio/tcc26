// Ponto de entrada para rodar no computador / servidor Node (npm start).
// No Cloudflare, o ponto de entrada é src/worker.js.
import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarApp } from './app.js';
import { seedAdmin } from './seed.js';

const PORT = process.env.PORT || 3000;
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const app = criarApp({ pastaFrontend: path.join(raiz, 'frontend', 'dist') });

async function start() {
  try {
    await seedAdmin();
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (err) {
    console.error('Erro ao iniciar o servidor:', err);
    process.exit(1);
  }
}

start();
