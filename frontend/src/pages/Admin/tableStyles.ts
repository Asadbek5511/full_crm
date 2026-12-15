import type { SxProps, Theme } from '@mui/material/styles'

/**
 * Admin jadvallari uchun umumiy sx — Figma'dagi "Administratorlar / Kurslar /
 * To'lovlar" jadvallariga mos: kulrang sarlavha qatori, ustunlar orasida
 * vertikal chiziq, qator hover'ida yumshoq ko'tarilish.
 */
export const tableSx: SxProps<Theme> = {
  minWidth: 760,
  borderCollapse: 'separate',
  borderSpacing: 0,

  '& .MuiTableCell-root': {
    borderBottom: '1px solid #eff0f1',
    borderRight: '1px solid #eff0f1',
    fontSize: 14,
    color: '#2f3641',
    padding: '13px 16px',
    transition: 'background 0.18s cubic-bezier(0.32,0.72,0,1)',
  },
  '& .MuiTableCell-root:last-of-type': {
    borderRight: 'none',
  },

  '& .MuiTableCell-head': {
    backgroundColor: '#f7f7f8',
    color: '#5e636a',
    fontWeight: 600,
    fontSize: 13,
    letterSpacing: 0,
    whiteSpace: 'nowrap',
    borderTop: '1px solid #eff0f1',
  },
  '& .MuiTableHead-root .MuiTableRow-root:first-of-type .MuiTableCell-root:first-of-type': {
    borderTopLeftRadius: 10,
  },
  '& .MuiTableHead-root .MuiTableRow-root:first-of-type .MuiTableCell-root:last-of-type': {
    borderTopRightRadius: 10,
  },

  '& .MuiTableBody-root .MuiTableRow-root': {
    position: 'relative',
  },
  '& .MuiTableBody-root .MuiTableRow-root:hover .MuiTableCell-root': {
    backgroundColor: '#fafbfd',
  },
  '& .MuiTableBody-root .MuiTableRow-root:last-of-type .MuiTableCell-root': {
    borderBottom: 'none',
  },

  // Saralash / filtr ikonkalari sarlavhada
  '& .MuiTableSortLabel-root': {
    color: 'inherit',
  },
  '& .MuiCheckbox-root': {
    color: '#c8ccd2',
    transition: 'transform 0.16s cubic-bezier(0.34,1.56,0.64,1)',
  },
  '& .MuiCheckbox-root:hover': {
    transform: 'scale(1.12)',
    backgroundColor: 'transparent',
  },
  '& .MuiCheckbox-root.Mui-checked': {
    color: '#3b81f4',
  },
}
