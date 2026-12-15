# Docker bilan ishga tushirish

IT Live Academy to'liq stack: **nginx (SPA + reverse proxy) → NestJS API → PostgreSQL + Redis**.

Backend va frontend bitta `docker-compose.yml` bilan boshqariladi — barcha
buyruqlar **loyiha ildizidan** (`final/`) bajariladi:

```
final/
├── docker-compose.yml      ← yagona stack
├── .env.docker             ← barcha servislar uchun o'zgaruvchilar
├── backend/Dockerfile      ← deps → prod-deps → builder → migrator → runner
└── frontend/Dockerfile     ← builder (Vite) → runner (nginx)
```

## Arxitektura

```
                 :8080
                   │
            ┌──────▼──────┐   web tarmog'i
            │     web     │  nginx: SPA, /api/* proxy, yuklangan fayllar
            └──────┬──────┘
                   │
            ┌──────▼──────┐   data tarmog'i
            │   backend   │  NestJS (port ochilmagan)
            └───┬─────┬───┘
                │     │
        ┌───────▼─┐ ┌─▼──────┐
        │   db    │ │ redis  │  ikkalasi ham faqat ichki tarmoqda
        └─────────┘ └────────┘

        migrator — bir martalik konteyner: `prisma migrate deploy`
```

Brauzerdan faqat **bitta port** ochiq (`8080`). PostgreSQL va Redis host'ga
umuman chiqarilmagan. Konteynerlar bir-birini `localhost` orqali emas, servis
nomi orqali topadi (`db`, `redis`, `backend`).

## 1. Sozlash

```bash
cp .env.docker.example .env.docker
```

`.env.docker` da majburiy qiymatlarni to'ldiring:

| O'zgaruvchi | Izoh |
|---|---|
| `POSTGRES_PASSWORD` | `openssl rand -hex 24` |
| `JWT_SECRET` | `openssl rand -hex 32` |
| `SUPERADMIN_NAME/CONTACT/EMAIL/PASSWORD` | birinchi ishga tushishda superadmin yaratiladi |
| `APP_ORIGIN` | tashqi manzil, CORS shu qiymatdan olinadi (masalan `https://itlive.uz`) |
| `ESKIZ_EMAIL/ESKIZ_PASSWORD` | SMS (OTP) uchun — bo'sh bo'lsa OTP `503` qaytaradi |
| `SMTP_APP_PASSWORD` | Gmail app password (parol tiklash xatlari) |
| `PAYME_MERCHANT_KEY`, `CLICK_SECRET_KEY` | to'lov callback imzosini tekshirish |

> `.env.docker` loyihaning `.env` faylidan **alohida** turadi: `.env` da Vite
> dev manzili yozilgan va u production image'iga tushib qolmasligi kerak.
> `.env.docker` `.gitignore` ga qo'shilgan.

## 2. Ishga tushirish

```bash
docker compose --env-file .env.docker up -d --build
```

Ochish: <http://localhost:8080> · Swagger: <http://localhost:8080/swagger>

Boshqa buyruqlar:

```bash
docker compose --env-file .env.docker ps                    # holat
docker compose --env-file .env.docker logs -f backend       # loglar
docker compose --env-file .env.docker restart backend       # qayta ishga tushirish
docker compose --env-file .env.docker down                  # to'xtatish (ma'lumot saqlanadi)
docker compose --env-file .env.docker down -v               # ma'lumotlar bilan o'chirish
```

Har safar `--env-file` yozmaslik uchun:

```bash
export COMPOSE_ENV_FILES=.env.docker
```

## 3. Migratsiyalar

Migratsiyalar **alohida bir martalik `migrator` konteynerida** ishlaydi:

```yaml
backend:
  depends_on:
    migrator:
      condition: service_completed_successfully
```

Ya'ni backend faqat `prisma migrate deploy` muvaffaqiyatli tugagach ko'tariladi.
Nega alohida:

- **Bitta joyda bajariladi.** Backend bir nechta nusxada (replica) ko'tarilsa
  ham migratsiya takrorlanmaydi — parallel `migrate deploy` advisory lock
  kutishiga va deploy sekinlashuviga olib keladi.
- **Runtime image toza.** Migratsiya vositalari ilova konteynerida turmaydi.
- **Xato ko'rinadi.** Migratsiya yiqilsa `migrator` non-zero bilan chiqadi va
  backend umuman ishga tushmaydi — yarim migratsiya qilingan baza ustida
  ilova ishlab ketmaydi.

`migrate deploy` faqat qo'llanmagan migratsiyalarni qo'llaydi, hech qachon
bazani tushirmaydi (`migrate dev`/`db push` dan farqli). Yangi migratsiya
yozish esa lokal muhitda bajariladi:

```bash
cd backend && npx prisma migrate dev --name <nom>
```

Qo'lda ishga tushirish:

```bash
docker compose --env-file .env.docker run --rm migrator
```

## 4. Ma'lumotlar (volume)

| Volume | Nima uchun |
|---|---|
| `db-data` | PostgreSQL ma'lumotlari |
| `uploads` | yuklangan rasm/video/hujjatlar (backend yozadi, nginx `:ro` o'qiydi) |

Mavjud fayllarni ko'chirish:

```bash
docker cp backend/src/uploads/. itlive-backend-1:/app/src/uploads/
```

Baza zaxirasi:

```bash
docker compose --env-file .env.docker exec db pg_dump -U itlive itlive > backup.sql
```

## 5. Eslatmalar

- **Frontend manzili build vaqtida "muzlaydi".** `PUBLIC_API_URL` (default
  `/api/v1`) o'zgarsa, `web` image'ini qayta build qilish kerak.
- **Video/fayllarni nginx uzatadi** — uploads volume unga read-only mount
  qilingan, Range/206 so'rovlari Node'ga tegmaydi.
- **Fayl hajmi**: nginx `client_max_body_size 210m` (backend limiti 200 MB).
- **Swagger** hammaga ochiq. Yopish uchun `nginx/nginx.conf` dagi `swagger`
  blokini o'chiring.
- **Demo ma'lumotlar** `NODE_ENV=production` da seed qilinmaydi — faqat
  superadmin yaratiladi.
- **HTTPS**: TLS'ni tashqi proxy (Traefik/Caddy/ALB) yoki shu nginx'ga
  sertifikat qo'shib bering; `APP_ORIGIN` ni `https://...` ga o'zgartiring.
