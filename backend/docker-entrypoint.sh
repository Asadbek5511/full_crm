#!/bin/sh
# Konteyner ishga tushishidan oldin baza tayyorligini kutadi.
#
# Compose'da `depends_on: condition: service_healthy` allaqachon bor, lekin
# bu skript ilovani compose'siz (k8s, swarm, `docker run`) ishga tushirganda
# ham himoya beradi: baza hali ulanishga tayyor bo'lmasa, konteyner darrov
# yiqilib qayta-qayta restart bo'lmaydi.

set -e

# Docker named volume mount nuqtasini root nomidan yaratadi, shuning uchun
# ilova (node foydalanuvchisi) unga yoza olmaydi — fayl yuklash EACCES beradi.
# Root'da bir marta egalikni to'g'irlaymiz va darhol huquqni tashlaymiz.
UPLOAD_DIR="${UPLOAD_DIR:-/app/src/uploads}"

if [ "$(id -u)" = "0" ]; then
	mkdir -p "$UPLOAD_DIR"
	chown -R node:node "$UPLOAD_DIR"
	exec su-exec node "$0" "$@"
fi

if [ -z "$DATABASE_URL" ]; then
	echo "[entrypoint] DATABASE_URL sozlanmagan" >&2
	exit 1
fi

ATTEMPTS="${DB_WAIT_ATTEMPTS:-60}"
DELAY="${DB_WAIT_DELAY:-2}"
attempt=1

echo "[entrypoint] Baza kutilmoqda..."

while [ "$attempt" -le "$ATTEMPTS" ]; do
	if node -e "const{Client}=require('pg');const c=new Client({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:3000});c.connect().then(()=>c.end()).then(()=>process.exit(0)).catch(()=>process.exit(1))" 2>/dev/null; then
		echo "[entrypoint] Baza tayyor (${attempt}-urinish)."
		exec "$@"
	fi

	echo "[entrypoint] Baza tayyor emas (${attempt}/${ATTEMPTS}), ${DELAY}s kutamiz..."
	sleep "$DELAY"
	attempt=$((attempt + 1))
done

echo "[entrypoint] Bazaga ulanib bo'lmadi: $((ATTEMPTS * DELAY))s kutildi" >&2
exit 1
