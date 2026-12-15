import { useCallback, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import { publicApi, type Category, type Course } from '../../../api'
import { useApi } from '../../../api/useApi'
import CourseCard from './CourseCard'
import CategoryFilters from './CategoryFilters'

/** Landingda faqat bir nechta kurs ko'rsatiladi, qolgani "Kurslar" sahifasida. */
const PREVIEW_COUNT = 4

export default function Courses() {
  const [activeCategory, setActiveCategory] = useState<number | null>(null)
  const [liked, setLiked] = useState<number[]>([])

  const courses = useApi<Course[]>(useCallback(() => publicApi.courses(), []))
  // Kategoriyalar bo'lmasa ham kurslar ko'rinaveradi — filtr shunchaki yashiriladi.
  const categories = useApi<Category[]>(
    useCallback(() => publicApi.categories().catch(() => [] as Category[]), []),
  )

  const list = courses.data ?? []
  const visible = (
    activeCategory === null ? list : list.filter((c) => c.categoryId === activeCategory)
  ).slice(0, PREVIEW_COUNT)

  const toggleLike = (id: number) =>
    setLiked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  return (
    <section className="lp-courses">
      <div className="lp-container">
        <div className="lp-section-title">
          <h2>Ommabop kurslar</h2>
          <p className="lp-courses__subtitle">
            Kasbga yo‘naltirilgan praktikumlar yordamida eng tez va samarali yo‘llar bilan
            mutaxassislar qatoriga qo‘shiling. Har bir praktikum soha mutaxassislari tomonidan eng
            zamonaviy o‘quv reja asosida tayyorlangan
          </p>
        </div>

        <CategoryFilters
          align="center"
          categories={categories.data ?? []}
          active={activeCategory}
          onSelect={setActiveCategory}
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
        ) : visible.length === 0 ? (
          <p className="lp-cards__empty">Hozircha bu yo‘nalishda kurslar yo‘q.</p>
        ) : (
          <div className="lp-cards">
            {visible.map((c) => (
              <CourseCard
                key={c.id}
                course={c}
                liked={liked.includes(c.id)}
                onToggleLike={() => toggleLike(c.id)}
              />
            ))}
          </div>
        )}

        <div className="lp-courses__more">
          <Button
            component={RouterLink}
            to={activeCategory === null ? '/courses' : `/courses?category=${activeCategory}`}
            variant="contained"
            sx={{ borderRadius: '8px', px: '24px', height: 48 }}
          >
            Barcha kurslarni ko‘rish
          </Button>
        </div>
      </div>
    </section>
  )
}
