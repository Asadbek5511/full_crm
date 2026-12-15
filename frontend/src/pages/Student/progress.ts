/**
 * Kurs bo'yicha ko'rilgan darslar. Backendda progress jadvali yo'q, shuning
 * uchun brauzerda saqlanadi: dars ochilganda belgilanadi, «Mening kurslarim»
 * kartasi esa foizni shundan hisoblaydi.
 */
const KEY = 'itlive-progress'

type Entry = { watched: string[]; total: number }
type Store = Record<string, Entry>

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Store) : {}
  } catch {
    return {}
  }
}

function write(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store))
  } catch {
    // Xotira to'lgan bo'lsa progress yozilmaydi — bu oqimni to'xtatmaydi.
  }
}

/** Dars ochilganda chaqiriladi. `total` — kursdagi darslar soni. */
export function markWatched(courseId: number | string, lessonId: string, total: number) {
  if (!lessonId || !total) return

  const store = read()
  const entry = store[String(courseId)] ?? { watched: [], total }

  if (!entry.watched.includes(lessonId)) entry.watched = [...entry.watched, lessonId]
  entry.total = total

  store[String(courseId)] = entry
  write(store)
}

/** Kartadagi «Ko'rildi: N%» uchun. Ma'lumot bo'lmasa 0 qaytadi. */
export function courseProgress(courseId: number | string): number {
  const entry = read()[String(courseId)]
  if (!entry?.total) return 0

  // Dars o'chirilgan bo'lsa ko'rilganlar soni umumiy sondan oshib ketmasin.
  return Math.min(100, Math.round((entry.watched.length / entry.total) * 100))
}
