import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { usuariosTable } from './schemas/usuario.js';
import { estoquesTable } from './schemas/estoque.js';
import { produtosTable } from './schemas/produto.js';

// A conexão é criada só no primeiro uso. Assim o Cloudflare consegue carregar o código
// antes de ler os segredos, e o erro de DATABASE_URL ausente aparece na requisição.
let instancia;

function conectar() {
  if (instancia) return instancia;
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL não está definida. No computador, preencha o .env; no Cloudflare, cadastre em Settings > Variables and Secrets.');
  }
  instancia = drizzle({
    client: neon(databaseUrl),
    schema: { usuariosTable, estoquesTable, produtosTable },
  });
  return instancia;
}

export const db = new Proxy({}, {
  get(_alvo, prop) {
    const real = conectar();
    const valor = real[prop];
    return typeof valor === 'function' ? valor.bind(real) : valor;
  },
});
