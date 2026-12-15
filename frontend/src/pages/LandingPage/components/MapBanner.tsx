import Button from '@mui/material/Button'
import { Link as RouterLink } from 'react-router-dom'

export default function MapBanner() {
  return (
    <section className="lp-map">
      <span className="lp-map__dots" />
      <div className="lp-container lp-map__inner">
        <h2>Istalgan nuqtadan onlayn o’qish imkoniyati</h2>
        <p>Biz sizga bu imkoniyatni taqdim qilamiz</p>
        <Button
          component={RouterLink}
          to="/register"
          variant="contained"
          sx={{
            borderRadius: '8px',
            px: '24px',
            height: 48,
            backgroundColor: '#fff',
            color: '#3b81f4',
            '&:hover': { backgroundColor: '#eef4ff' },
          }}
        >
          Ro’yxatdan o’tish
        </Button>
      </div>
    </section>
  )
}
