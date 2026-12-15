import { createTheme } from '@mui/material/styles'

// Shared MUI theme built from the IT Live Academy Figma design tokens.
const ease = 'cubic-bezier(0.32, 0.72, 0, 1)'
const spring = 'cubic-bezier(0.34, 1.56, 0.64, 1)'

const theme = createTheme({
  palette: {
    primary: { main: '#3B81F4', dark: '#2F6CE0', contrastText: '#FFFFFF' },
    secondary: { main: '#F2F4F7', contrastText: '#344054' },
    success: { main: '#22C55E' },
    warning: { main: '#FCB823' },
    error: { main: '#F04438' },
    text: { primary: '#1C232C', secondary: '#636C79' },
    divider: '#E3E4E6',
  },
  typography: {
    fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif',
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          fontSize: 14,
          lineHeight: 1.4,
          minHeight: 44,
          paddingInline: 18,
          borderRadius: 10,
          boxShadow: 'none',
          transition: `background 0.24s ${ease}, box-shadow 0.24s ${ease}, transform 0.14s ${ease}, border-color 0.24s ${ease}`,
          '&:active': { transform: 'scale(0.97)' },
        },
        containedPrimary: {
          '&:hover': {
            backgroundColor: '#2F6CE0',
            boxShadow: '0 8px 20px rgba(59,129,244,0.32)',
            transform: 'translateY(-2px)',
          },
          '&:active': { transform: 'translateY(0) scale(0.97)' },
        },
        outlined: {
          borderColor: '#E3E4E6',
          color: '#2F3641',
          backgroundColor: '#fff',
          '&:hover': {
            borderColor: '#D7D9DD',
            backgroundColor: '#F7F7F8',
            transform: 'translateY(-1px)',
          },
        },
        sizeSmall: { minHeight: 36, paddingInline: 14, fontSize: 13 },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: `background 0.2s ${ease}, color 0.2s ${ease}, transform 0.16s ${spring}`,
          '&:hover': { transform: 'scale(1.08)' },
          '&:active': { transform: 'scale(0.92)' },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#fff',
          transition: `box-shadow 0.2s ${ease}`,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: '#E3E4E6' },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#D7D9DD' },
          '&.Mui-focused': { boxShadow: '0 0 0 4px rgba(59,129,244,0.22)' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 1 },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: { borderRadius: 12 },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 16 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#1C232C',
          fontSize: 12,
          fontWeight: 500,
          borderRadius: 8,
          padding: '6px 10px',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 999 },
      },
    },
  },
})

export default theme
