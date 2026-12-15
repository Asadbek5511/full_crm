import Button from '@mui/material/Button'
import type { Category } from '../../../api'

const ALL = 'Barcha kurslar'

/**
 * Yo'nalish tugmalari — landing va "Kurslar" sahifasida bir xil ko'rinadi:
 * tanlangani to'ldirilgan, qolganlari ko'k chegara va ko'k matn bilan.
 */
export default function CategoryFilters({
  categories,
  active,
  onSelect,
  align = 'left',
}: {
  categories: Category[]
  active: number | null
  onSelect: (id: number | null) => void
  align?: 'left' | 'center'
}) {
  if (categories.length === 0) return null

  const items: { id: number | null; name: string }[] = [
    { id: null, name: ALL },
    ...categories.map((c) => ({ id: c.id, name: c.name })),
  ]

  return (
    <div className={`lp-filters${align === 'center' ? ' lp-filters--center' : ''}`}>
      {items.map((item) => {
        const selected = active === item.id
        return (
          <Button
            key={item.name}
            onClick={() => onSelect(item.id)}
            variant={selected ? 'contained' : 'outlined'}
            disableRipple
            sx={{
              borderRadius: '8px',
              px: '20px',
              py: '10px',
              minHeight: 44,
              fontWeight: 500,
              ...(selected
                ? {}
                : {
                    color: 'var(--blue, #3b81f4)',
                    borderColor: 'var(--blue, #3b81f4)',
                    backgroundColor: 'var(--surface-2, #fff)',
                    '&:hover': {
                      borderColor: 'var(--blue, #3b81f4)',
                      backgroundColor: 'var(--gray-50, #f7faff)',
                    },
                  }),
            }}
          >
            {item.name}
          </Button>
        )
      })}
    </div>
  )
}
