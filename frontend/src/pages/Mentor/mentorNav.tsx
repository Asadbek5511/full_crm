import GridViewOutlined from '@mui/icons-material/GridViewOutlined'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import PlayLessonOutlined from '@mui/icons-material/PlayLessonOutlined'
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import PersonOutlineOutlined from '@mui/icons-material/PersonOutlineOutlined'
import type { NavConfig } from '../Admin/navTypes'

export const mentorNavConfig: NavConfig = {
  sectionLabel: 'Mentor paneli',
  entries: [
    { label: 'Asosiy', to: '/mentor/dashboard', icon: <GridViewOutlined /> },
    { label: 'Guruhlarim', to: '/mentor/groups', icon: <GroupsOutlined /> },
    { label: 'Darslar', to: '/mentor/lessons', icon: <PlayLessonOutlined /> },
    { label: 'Uy vazifalari', to: '/mentor/homework', icon: <AssignmentOutlined /> },
    { label: 'Davomat', to: '/mentor/attendance', icon: <FactCheckOutlined /> },
    { label: 'O’quvchilar', to: '/mentor/students', icon: <SchoolOutlined /> },
    { label: 'Profil', to: '/mentor/profile', icon: <PersonOutlineOutlined /> },
  ],
}
