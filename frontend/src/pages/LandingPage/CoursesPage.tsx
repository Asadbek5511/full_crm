import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import theme from '../../theme'
import Navbar from './components/Navbar'
import SiteFooter from './components/SiteFooter'
import CourseCard from './components/CourseCard'
import CategoryFilters from './components/CategoryFilters'
import { useDarkMode } from './useDarkMode'
import { favoritesApi, publicApi, type Category, type Course } from '../../api'
import { useApi } from '../../api/useApi'
import { useAuth } from '../../auth/useAuth'
import './landing.css'

/** Bir bosishda nechta kurs qo'shiladi. */
const PAGE_SIZE = 6

/**
 * Admin qo'shgan barcha kurslar. Ochiq sahifa — token talab qilinmaydi.
 * `?category=<id>` bilan ochilsa, o'sha yo'nalish tanlangan holda keladi
 * (navbardagi "Kurslar" ro'yxati shu manzilga olib boradi).
 */
export default function CoursesPage() {
  const { dark, toggleDark } = useDarkMode()
  const { user } = useAuth()
  const isStudent = user?.role === 'STUDENT'

  const [params, setParams] = useSearchParams()
  const categoryParam = params.get('category')
  const activeCategory = categoryParam ? Number(categoryParam) : null

  const [visible, setVisible] = useState(PAGE_SIZE)
  const [liked, setLiked] = useState<number[]>([])

  const courses = useApi<Course[]>(useCallback(() => publicApi.courses(), []))
  const categories = useApi<Category[]>(
    useCallback(() => publicApi.categories().catch(() => [] as Category[]), []),
  )

  // Sevimlilar faqat o'quvchida bor — mehmonda so'rov yuborilmaydi.
  useApi<number[]>(
    useCallback(async () => {
      if (!isStudent) return []
      const favorites = await favoritesApi.list().catch(() => [] as Course[])
      const ids = favorites.map((c) => c.id)
      setLiked(ids)
      return ids
    }, [isStudent]),
    [isStudent],
  )

  const list = (courses.data ?? []).filter((c) =>
    activeCategory === null ? true : c.categoryId === activeCategory,
  )

  // Yo'nalish almashsa ro'yxat boshidan ko'rsatiladi.
  useEffect(() => setVisible(PAGE_SIZE), [categoryParam])

  const selectCategory = (id: number | null) => {
    if (id === null) setParams({}, { replace: true })
    else setParams({ category: String(id) }, { replace: true })
  }

  const toggleLike = async (id: number) => {
    // Avval UI'ni o'zgartiramiz, so'rov xato bersa qaytaramiz.
    const flip = () =>
      setLiked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

    flip()
    if (!isStudent) return

    try {
      await favoritesApi.toggle(id)
    } catch {
      flip()
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <div className={`lp${dark ? ' lp--dark' : ''}`}>
        <Navbar dark={dark} onToggleDark={toggleDark} />

        <section className="lp-courses lp-coursespage">
          <div className="lp-container">
            <h1 className="lp-coursespage__title">Kurslar</h1>

            <CategoryFilters
              categories={categories.data ?? []}
              active={activeCategory}
              onSelect={selectCategory}
            />

            {courses.loading ? (
              <p className="lp-cards__empty">
                <CircularProgress size={26} />
              </p>
            ) : courses.error ? (
              <p className="lp-cards__empty">
                Kurslarni yuklab bo‘lmadi: {courses.error}{' '}
                <Button size="small" onClick={courses.reload}>
                  Qayta urinish
                </Button>
              </p>
            ) : list.length === 0 ? (
              <p className="lp-cards__empty">
                {activeCategory !== null
                  ? 'Bu yo‘nalishda hozircha kurs yo‘q.'
                  : 'Hozircha kurslar qo‘shilmagan.'}
              </p>
            ) : (
              <>
                <div className="lp-cards">
                  {list.slice(0, visible).map((c) => (
                    <CourseCard
                      key={c.id}
                      course={c}
                      liked={liked.includes(c.id)}
                      onToggleLike={() => toggleLike(c.id)}
                    />
                  ))}
                </div>

                {visible < list.length && (
                  <div className="lp-courses__more">
                    <Button
                      variant="contained"
                      onClick={() => setVisible((v) => v + PAGE_SIZE)}
                      sx={{ borderRadius: '8px', px: '24px', height: 48 }}
                    >
                      Barcha kurslarni ko‘rish
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        <SiteFooter />
      </div>
    </ThemeProvider>
  )
}
