# Stage 1: Install dependencies, generate Prisma client, and compile TypeScript
FROM node:24-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci --no-audit --no-fund

COPY prisma ./prisma
COPY prisma.config.ts tsconfig*.json nest-cli.json ./
COPY src ./src

# Dummy URL at build time only for Prisma client codegen
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate \
  && npm run build

# Stage 2: Lean production runtime (ownership assigned during copy to avoid slow OverlayFS chown)
FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --chown=node:node package*.json ./
COPY --chown=node:node prisma ./prisma
COPY --chown=node:node prisma.config.ts ./
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/dist ./dist

USER node

EXPOSE 3000

CMD ["sh", "-c", "npx prisma db push && exec node dist/main"]
