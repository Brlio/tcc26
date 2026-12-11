// Envia os segredos do seu arquivo .env para o Worker no Cloudflare.
// Uso: npm run cf:secrets   (precisa ter feito "npx wrangler login" antes)
// Os valores não aparecem na tela e não vão para o GitHub.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import dotenv from 'dotenv';

const SEGREDOS = ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_NAME', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'];

if (!fs.existsSync('.env')) {
  console.error('Arquivo .env não encontrado. Copie .env.example para .env e preencha.');
  process.exit(1);
}

const env = dotenv.parse(fs.readFileSync('.env'));
const faltando = ['DATABASE_URL', 'JWT_SECRET'].filter((k) => !env[k]);
if (faltando.length) {
  console.error(`Preencha no .env: ${faltando.join(', ')}`);
  process.exit(1);
}

const valores = Object.fromEntries(SEGREDOS.filter((k) => env[k]).map((k) => [k, env[k]]));
console.log(`Enviando: ${Object.keys(valores).join(', ')}`);

const r = spawnSync('npx', ['wrangler', 'secret', 'bulk'], {
  input: JSON.stringify(valores),
  stdio: ['pipe', 'inherit', 'inherit'],
  shell: process.platform === 'win32',
});
process.exit(r.status ?? 1);
