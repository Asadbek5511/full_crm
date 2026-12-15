import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import type { NavConfig } from '../Admin/navTypes'

/**
 * O'quvchi paneli bitta bo'limdan iborat: darslar, videolar va uy vazifalari
 * kursning ichida — «Ko'rishni boshlash» ochadigan sahifada ko'rinadi.
 */
export const studentNavConfig: NavConfig = {
  sectionLabel: 'O\u2019quvchi paneli',
  entries: [{ label: 'Mening kurslarim', to: '/student/my-courses', icon: <MenuBookOutlined /> }],
}
