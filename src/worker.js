// Ponto de entrada no Cloudflare Workers.
// O painel (frontend/dist) é servido direto pelo Cloudflare; só /api/* chega aqui.
import { httpServerHandler } from 'cloudflare:node';
import { criarApp } from './server/app.js';
import { seedAdmin } from './server/seed.js';

// Cria o administrador inicial uma vez por instância (se ADMIN_* estiverem configurados).
let seed;
function garantirAdmin(req, res, next) {
  seed ??= seedAdmin().catch((err) => {
    seed = undefined; // tenta de novo na próxima requisição
    throw err;
  });
  seed.then(() => next(), next);
}

const app = criarApp({ antesDasRotas: garantirAdmin });

app.listen(3000);
export default httpServerHandler({ port: 3000 });
