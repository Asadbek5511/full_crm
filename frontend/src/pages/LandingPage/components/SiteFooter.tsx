import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import logo from '../../../assets/landing/logo-footer.svg'
import logoOnDark from '../../../assets/landing/logo-ondark.svg'
import playIc from '../../../assets/landing/play-circle.svg'

/** Intro video havolasi — oddiy YouTube havolasini ham qo'yish mumkin. */
const INTRO_VIDEO_URL = 'https://youtu.be/OHz0xIR8uwI?si=LEEMijVEz8k6vcn0'

/**
 * YouTube `watch` va `youtu.be` havolalari iframe ichida ochilmaydi —
 * ularni `embed` ko'rinishiga o'giramiz.
 */
function toEmbedUrl(url: string): string {
  try {
    const parsed = new URL(url)

    if (parsed.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed${parsed.pathname}`
    }
    if (parsed.hostname.endsWith('youtube.com')) {
      if (parsed.pathname === '/watch') {
        const id = parsed.searchParams.get('v')
        if (id) return `https://www.youtube.com/embed/${id}`
      }
      return url
    }
    return url
  } catch {
    return url
  }
}

export default function SiteFooter() {
  const [videoOpen, setVideoOpen] = useState(false)

  return (
    <footer className="lp-footer">
      <div className="lp-container lp-footer__cta">
        <img className="lp-logo lp-logo--onlight" src={logo} alt="IT Live Academy" />
        <img className="lp-logo lp-logo--ondark" src={logoOnDark} alt="" aria-hidden="true" />
        <div className="lp-footer__heading">
          <h2>Biz bilan muvaffaqiyatga erishing</h2>
          <p>Eng kuchlilar biz bilan qoladi!</p>
        </div>
        <div className="lp-footer__actions">
          <Button
            variant="outlined"
            onClick={() => setVideoOpen(true)}
            startIcon={<img src={playIc} alt="" width={20} height={20} />}
            sx={{
              borderRadius: '8px',
              px: '18px',
              py: '12px',
              color: '#344054',
              borderColor: '#f2f4f7',
              backgroundColor: '#f2f4f7',
              '&:hover': { backgroundColor: '#e7ebf1', borderColor: '#e7ebf1' },
            }}
          >
            Intro video
          </Button>
          <Button
            component={RouterLink}
            to="/contact"
            variant="contained"
            sx={{ borderRadius: '8px', px: '18px', py: '12px' }}
          >
            Bog’lanish
          </Button>
        </div>
      </div>

      <div className="lp-container">
        <div className="lp-footer__bottom">
          <span>© 2024. Barcha huquqlar himoyalangan</span>
          <div className="lp-footer__links">
            <a href="#">Terminlar</a>
            <a href="#">Xavfsizlik</a>
          </div>
        </div>
      </div>

      <Dialog open={videoOpen} onClose={() => setVideoOpen(false)} maxWidth="md" fullWidth>
        <DialogContent sx={{ p: 0, position: 'relative', lineHeight: 0 }}>
          <IconButton
            onClick={() => setVideoOpen(false)}
            aria-label="Yopish"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              zIndex: 1,
              color: '#fff',
              backgroundColor: 'rgba(0,0,0,0.45)',
              '&:hover': { backgroundColor: 'rgba(0,0,0,0.65)' },
            }}
          >
            <CloseIcon />
          </IconButton>
          <iframe
            src={toEmbedUrl(INTRO_VIDEO_URL)}
            title="IT Live Academy intro video"
            style={{ display: 'block', width: '100%', aspectRatio: '16 / 9', border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </DialogContent>
      </Dialog>
    </footer>
  )
}
