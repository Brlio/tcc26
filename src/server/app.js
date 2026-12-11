import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import authRoutes from './routes/auth.routes.js';
import usuarioRoutes from './routes/usuario.routes.js';
import estoqueRoutes from './routes/estoque.routes.js';
import produtoRoutes from './routes/produto.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

// antesDasRotas: middleware opcional rodado antes da API (o Cloudflare usa para criar o admin).
// pastaFrontend: quando informado, o mesmo servidor entrega o painel compilado (modo Node).
export function criarApp({ pastaFrontend, antesDasRotas } = {}) {
  const app = express();

  const corsOrigins = (process.env.CORS_ORIGIN || '').split(',').map((origin) => origin.trim()).filter(Boolean);
  app.use(cors(corsOrigins.length ? { origin: corsOrigins } : {}));
  app.use(express.json());
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  if (antesDasRotas) app.use(antesDasRotas);

  // Rotas da API
  app.use('/api/auth', authRoutes);
  app.use('/api/usuarios', usuarioRoutes);
  app.use('/api/estoques', estoqueRoutes);
  app.use('/api/produtos', produtoRoutes);

  // Frontend já compilado (npm run build): o mesmo servidor entrega o painel em http://localhost:3000
  if (pastaFrontend && fs.existsSync(path.join(pastaFrontend, 'index.html'))) {
    app.use(express.static(pastaFrontend));
    app.use((req, res, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(path.join(pastaFrontend, 'index.html'));
      }
      return next();
    });
  }

  // Middleware de Erro
  app.use(errorHandler);

  return app;
}
