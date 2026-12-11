import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { usuariosTable } from './schemas/usuario.js';
import { estoquesTable } from './schemas/estoque.js';
import { produtosTable } from './schemas/produto.js';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
 throw new Error('DATABASE_URL não está definida. Copie .env.example para .env e informe a URL real do PostgreSQL antes de iniciar o backend.');
}

const client = neon(databaseUrl);

export const db = drizzle({
 client,
 schema: { usuariosTable, estoquesTable, produtosTable },
});
