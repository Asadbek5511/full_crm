import GridViewOutlined from '@mui/icons-material/GridViewOutlined'
import PeopleAltOutlined from '@mui/icons-material/PeopleAltOutlined'
import Groups2Outlined from '@mui/icons-material/Groups2Outlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import CalculateOutlined from '@mui/icons-material/CalculateOutlined'
import ChatBubbleOutlineOutlined from '@mui/icons-material/ChatBubbleOutlineOutlined'
import type { NavConfig } from './navTypes'

// Tuzilma Figma'dagi "Kurslar" ekranining chap paneliga mos.
export const adminNavConfig: NavConfig = {
  sectionLabel: 'Boshqaruv paneli',
  entries: [
    { label: 'Asosiy', to: '/admin/dashboard', icon: <GridViewOutlined /> },
    {
      label: 'Foydalanuvchilar',
      icon: <PeopleAltOutlined />,
      children: [
        { label: 'Administratorlar', to: '/admin/administrators' },
        { label: 'Mentorlar', to: '/admin/mentors' },
        { label: 'Assistentlar', to: '/admin/assistants' },
        { label: 'O’quvchilar', to: '/admin/students' },
      ],
    },
    { label: 'Guruhlar', to: '/admin/groups', icon: <Groups2Outlined /> },
    {
      label: 'Kurslar',
      icon: <MenuBookOutlined />,
      children: [
        { label: 'Barcha kurslar', to: '/admin/courses' },
        { label: 'Kategoriyalar', to: '/admin/categories' },
        { label: 'Bo’limlar', to: '/admin/sections' },
        { label: 'Darslar', to: '/admin/lessons' },
        { label: 'Natijalar', to: '/admin/results' },
      ],
    },
    { label: 'To’lovlar', to: '/admin/payments', icon: <CalculateOutlined /> },
    { label: 'Izohlar', to: '/admin/comments', icon: <ChatBubbleOutlineOutlined /> },
  ],
}
