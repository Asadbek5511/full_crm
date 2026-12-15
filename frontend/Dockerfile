# syntax=docker/dockerfile:1
#
# IT Live frontend (React 19 + Vite) — nginx orqali beriladi va
# backend uchun reverse proxy vazifasini ham shu nginx bajaradi.

ARG NODE_IMAGE=node:24-alpine
ARG NGINX_IMAGE=nginx:1.29-alpine

########################  1. Build  ########################
FROM ${NODE_IMAGE} AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite `import.meta.env` ni build vaqtida "muzlatadi", shuning uchun manzil
# build argument sifatida keladi. Default — nisbiy yo'l: brauzer so'rovi
# o'sha nginx'ga tushadi va u backend'ga uzatadi (CORS umuman kerak emas).
ARG VITE_API_URL=/api/v1
ENV VITE_API_URL=${VITE_API_URL}

RUN npm run build

########################  2. Runtime  ########################
FROM ${NGINX_IMAGE} AS runner

# Standart server bloki o'rniga o'zimizniki.
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

# Yuklangan fayllar volume'i shu yerga mount qilinadi (docker-compose.yml).
RUN mkdir -p /var/www/uploads

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1/healthz >/dev/null 2>&1 || exit 1
