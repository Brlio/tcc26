# Multi-stage build para produção
FROM node:20-alpine AS base
WORKDIR /app

# ----------------------------------------
# Stage 1: Install dependencies
# ----------------------------------------
FROM base AS deps
# Copia package.json dos dois projetos
COPY package*.json ./
COPY frontend/package*.json ./frontend/
# Instala dependências de produção
RUN npm ci --omit=dev && npm ci --prefix frontend --omit=dev

# ----------------------------------------
# Stage 2: Build frontend
# ----------------------------------------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/frontend/node_modules ./frontend/node_modules
COPY . .
# Build do frontend (gera frontend/dist)
RUN npm run build --prefix frontend

# ----------------------------------------
# Stage 3: Production image
# ----------------------------------------
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Copia apenas o necessário
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/frontend/dist ./frontend/dist
COPY --from=builder /app/src ./src
COPY --from=builder /app/drizzle ./drizzle
COPY --from=builder /app/drizzle.config.js ./
COPY --from=builder /app/package*.json ./

# Usuário não-root para segurança
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 -G nodejs && \
    chown -R nextjs:nodejs /app
USER nextjs

EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

# Roda migrações e inicia o servidor
CMD ["sh", "-c", "npx drizzle-kit migrate && node src/server/index.js"]