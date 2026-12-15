# syntax=docker/dockerfile:1
#
# IT Live backend (NestJS 11 + Prisma 7 + PostgreSQL).
#
# Bosqichlar:
#   deps      – to'liq node_modules (dev + prod), faqat build uchun
#   prod-deps – production bog'liqliklari + generatsiya qilingan Prisma client
#   builder   – TypeScript -> dist
#   migrator  – bir martalik `prisma migrate deploy`
#   runner    – yakuniy runtime image

ARG NODE_IMAGE=node:24-alpine

########################  1. Build bog'liqliklari  ########################
FROM ${NODE_IMAGE} AS deps
WORKDIR /app

# Prisma'ning schema-engine binari (migratsiya) openssl'ga tayanadi.
RUN apk add --no-cache openssl libc6-compat

# Schema `postinstall: prisma generate` uchun oldindan kerak.
COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./

RUN npm ci

########################  2. Production bog'liqliklari  ########################
# `postinstall` shu yerda ham ishlaydi: Prisma client generatsiya qilinadi
# (Prisma 7 driver-adapter rejimida query'ni WASM compiler bajaradi).
FROM ${NODE_IMAGE} AS prod-deps
WORKDIR /app

RUN apk add --no-cache openssl libc6-compat

COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./

RUN npm ci --omit=dev && npm cache clean --force

########################  3. Build  ########################
FROM deps AS builder
WORKDIR /app

COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src

RUN npm run build

########################  4. Migratsiya  ########################
# Migratsiyalar alohida, bir martalik konteynerda bajariladi — backend bir
# nechta nusxada ko'tarilsa ham `migrate deploy` bitta joyda ishlaydi.
FROM prod-deps AS migrator
WORKDIR /app

ENV NODE_ENV=production

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh && chown -R node:node /app

USER node
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["npx", "prisma", "migrate", "deploy"]

########################  5. Runtime  ########################
FROM ${NODE_IMAGE} AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3001

# su-exec — entrypoint volume egaligini to'g'irlagach root huquqini tashlaydi.
RUN apk add --no-cache su-exec

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY package.json ./

# Ilova yo'llarni `process.cwd()` ga nisbatan oladi:
#   src/templates – email shablonlari (MailerModule)
#   src/uploads   – yuklangan fayllar (ServeStaticModule + multer)
COPY src/templates ./src/templates
RUN mkdir -p src/uploads && chown -R node:node /app/src

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# USER bu yerda qo'yilmaydi: entrypoint root'da boshlanib, uploads volume'ini
# `node` foydalanuvchisiga o'tkazadi va keyin o'zi `node` sifatida davom etadi.
EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
    CMD wget -qO- "http://127.0.0.1:${PORT}/api/v1/health" >/dev/null 2>&1 || exit 1

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "dist/main"]
