# TCC26 — Controle de estoque

Painel React + API Express + banco PostgreSQL (Neon). Roda no **Cloudflare Workers**
(painel e API no mesmo endereço) ou no seu computador com Node.

---

## 🚀 Publicar no Cloudflare (já está tudo configurado)

O banco de dados continua sendo o Neon. As tabelas já são criadas com `npm run db:migrate`.

### Opção A — Pelo GitHub (recomendado: cada `git push` publica sozinho)

1. Suba esta pasta para um repositório no GitHub.
2. No Cloudflare: **Workers & Pages → Create → Import a repository** → escolha o repositório → **Deploy**.
   Não precisa mudar nada: o `wrangler.jsonc` já diz como compilar e publicar.
3. Depois do primeiro deploy, abra o Worker **tcc26-facil → Settings → Variables and Secrets** e adicione como **Secret**:

   | Nome | Valor |
   |------|-------|
   | `DATABASE_URL` | a URL do Neon (a mesma do seu `.env`) |
   | `JWT_SECRET` | o mesmo do seu `.env` (ou uma frase longa e aleatória) |
   | `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | administrador inicial (opcional) |

4. Abra o endereço `https://tcc26-facil.<sua-conta>.workers.dev`. Pronto.

### Opção B — Direto do seu computador (sem GitHub)

```bash
npx wrangler login        # abre o navegador para você autorizar
npm run deploy            # compila e publica
npm run cf:secrets        # envia os segredos do seu .env para o Cloudflare
```

### Teste rápido

`https://<seu-endereço>/api/health` deve mostrar `{"status":"ok"}`.

---

## 💻 Rodar no seu computador

Pré-requisitos: Node.js 20+ e o arquivo `.env` (copie de `.env.example` e preencha).

```bash
npm run setup     # instala, compila o painel e cria as tabelas no banco
npm start         # abre em http://localhost:3000
```

Para simular o Cloudflare localmente: `npm run cf:dev` (abre em http://localhost:8787).

### Modo de desenvolvimento do painel

`npm run dev` no terminal 1 (API) e `npm --prefix frontend run dev` no terminal 2.
O painel abre em http://localhost:5173 e o Vite encaminha `/api` para a porta 3000.

## Testes

```bash
npm test
```

## Como está organizado

| Arquivo | Para que serve |
|---------|----------------|
| `src/worker.js` | Entrada no Cloudflare Workers |
| `src/server/index.js` | Entrada no Node (`npm start`) |
| `src/server/app.js` | Rotas da API (usadas pelos dois) |
| `wrangler.jsonc` | Configuração do Cloudflare |
| `frontend/` | Painel React (Vite) |
| `drizzle/` | Migrações do banco |

## Problemas comuns

- **Erro 500 no Cloudflare**: faltou cadastrar `DATABASE_URL` ou `JWT_SECRET` em *Variables and Secrets*.
- **Não consigo entrar**: o login é o e-mail e a senha do administrador (`ADMIN_*`).
- **Não tem estoque para cadastrar produto**: cadastre um estoque na aba "Estoques" antes.
- **Mudou a estrutura do banco**: rode `npm run db:migrate` no seu computador.

## Outras formas de publicar

Também há `Dockerfile` e `docker-compose.yml` para rodar em VPS / Railway / Render.
