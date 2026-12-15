import type { ReactNode } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import CloseRounded from '@mui/icons-material/CloseRounded'
import CheckRounded from '@mui/icons-material/CheckRounded'

/**
 * Dizayndagi modal: sarlavha + o'ng yuqorida yopish, pastda ko'k "Saqlash".
 * Mentor panelidagi barcha qo'shish/tahrirlash oynalari shundan foydalanadi.
 */
export default function MentorDialog({
  open,
  title,
  children,
  onClose,
  onSubmit,
  submitLabel = 'Saqlash',
  submitDisabled,
  loading,
  error,
}: {
  open: boolean
  title: string
  children: ReactNode
  onClose: () => void
  onSubmit: () => void
  submitLabel?: string
  submitDisabled?: boolean
  loading?: boolean
  error?: string | null
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { sx: { borderRadius: '14px' } } }}
    >
      <DialogTitle
        sx={{
          fontSize: 17,
          fontWeight: 700,
          color: '#101828',
          pr: 6,
          pb: 1,
        }}
      >
        {title}
        <IconButton
          onClick={onClose}
          aria-label="Yopish"
          sx={{ position: 'absolute', right: 12, top: 12, color: '#636c79' }}
          size="small"
        >
          <CloseRounded fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
        {children}
        {error && (
          <span style={{ fontSize: 13, color: '#d92d20' }}>{error}</span>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 0 }}>
        <Button
          onClick={onSubmit}
          disabled={submitDisabled || loading}
          variant="contained"
          startIcon={<CheckRounded />}
          sx={{ borderRadius: '8px', height: 42, px: '18px' }}
        >
          {loading ? 'Saqlanmoqda…' : submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
