import CircularProgress from '@mui/material/CircularProgress'

/** Sahifa chunk'i yuklanayotganda ko'rinadigan holat. */
export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <CircularProgress size={28} />
    </div>
  )
}
