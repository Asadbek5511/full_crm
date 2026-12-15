import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import Dialog from '@mui/material/Dialog'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Popover from '@mui/material/Popover'
import Grow from '@mui/material/Grow'
import SearchOutlined from '@mui/icons-material/SearchOutlined'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import FilterAltOutlined from '@mui/icons-material/FilterAltOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import AddCircleOutlineOutlined from '@mui/icons-material/AddCircleOutlineOutlined'
import KeyboardArrowDownOutlined from '@mui/icons-material/KeyboardArrowDownOutlined'
import InboxOutlined from '@mui/icons-material/InboxOutlined'
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined'
import RefreshOutlined from '@mui/icons-material/RefreshOutlined'
import { Link } from 'react-router-dom'

/* ============================================================
   Tugmalar
   ============================================================ */

type Ripple = { id: number; x: number; y: number }

/** Bosilgan nuqtadan tarqaladigan to'lqin — barcha admin tugmalari uchun. */
function useRipple() {
  const [ripples, setRipples] = useState<Ripple[]>([])
  const idRef = useRef(0)

  const spawn = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const id = ++idRef.current
    setRipples((list) => [...list, { id, x: e.clientX - box.left, y: e.clientY - box.top }])
    // Animatsiya tugagach DOM'dan olib tashlaymiz.
    window.setTimeout(() => setRipples((list) => list.filter((r) => r.id !== id)), 620)
  }, [])

  const nodes = ripples.map((r) => (
    <span key={r.id} className="abtn__ripple" style={{ left: r.x, top: r.y }} />
  ))

  return { spawn, nodes }
}

export type ButtonVariant = 'primary' | 'outline' | 'soft' | 'ghost' | 'danger'

type AdminButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: 'sm' | 'md' | 'lg'
  block?: boolean
  loading?: boolean
  startIcon?: ReactNode
  endIcon?: ReactNode
}

/** Loyihaning yagona tugmasi: hover ko'tarilishi, bosilish siqilishi, ripple. */
export function AdminButton({
  variant = 'primary',
  size = 'md',
  block,
  loading,
  startIcon,
  endIcon,
  className = '',
  children,
  onPointerDown,
  disabled,
  ...rest
}: AdminButtonProps) {
  const { spawn, nodes } = useRipple()

  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || loading}
      className={[
        'abtn',
        `abtn--${variant}`,
        size !== 'md' ? `abtn--${size}` : '',
        block ? 'abtn--block' : '',
        loading ? 'abtn--loading' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      onPointerDown={(e) => {
        if (!disabled && !loading) spawn(e)
        onPointerDown?.(e)
      }}
    >
      <span className="abtn__label">
        {startIcon}
        {children}
        {endIcon}
      </span>
      {nodes}
    </button>
  )
}

/** Dizayndagi «+ Qo'shish» tugmasi. */
export function AddButton({
  children = 'Qo’shish',
  onClick,
  disabled,
}: {
  children?: ReactNode
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <AdminButton onClick={onClick} disabled={disabled} startIcon={<AddCircleOutlineOutlined />}>
      {children}
    </AdminButton>
  )
}

/* ============================================================
   Sahifa sarlavhasi
   ============================================================ */

export function PageHeader({
  crumbs,
  title,
  action,
  homeTo = '/admin/dashboard',
  homeLabel,
}: {
  crumbs: string[]
  title: string
  action?: ReactNode
  homeTo?: string
  /** Birinchi bo'lak havola bo'lishi kerak bo'lmasa — bo'sh qoldiring. */
  homeLabel?: string
}) {
  return (
    <div className="admin-pagehead">
      <div>
        <h1 className="admin-pagehead__title">{title}</h1>
        <nav className="admin-breadcrumb">
          {homeLabel !== '' && (
            <>
              <Link to={homeTo}>{homeLabel ?? 'Asosiy'}</Link>
              <span className="sep" />
            </>
          )}
          {crumbs.map((c, i) => (
            <span key={c} style={{ display: 'contents' }}>
              {i > 0 && <span className="sep" />}
              <span className={i === crumbs.length - 1 ? 'current' : undefined}>{c}</span>
            </span>
          ))}
          {/* Dizaynda bitta bo'lakli yo'lak nuqta bilan tugaydi */}
          {homeLabel === '' && crumbs.length <= 1 && <span className="sep" />}
        </nav>
      </div>
      {action}
    </div>
  )
}

/* ============================================================
   Qidiruv / toolbar
   ============================================================ */

export function SearchBox({
  placeholder = 'Izlash',
  value,
  onSearch,
  buttonLabel,
}: {
  placeholder?: string
  value?: string
  onSearch?: (value: string) => void
  /** Berilsa — dizayndagi qidiruv tugmasi yonida chiqadi. */
  buttonLabel?: string
}) {
  const [inner, setInner] = useState('')
  const text = value ?? inner
  const inputRef = useRef<HTMLInputElement>(null)

  const set = (v: string) => {
    setInner(v)
    onSearch?.(v)
  }

  const box = (
    <div className="admin-searchbox">
      <SearchOutlined fontSize="small" />
      <input
        ref={inputRef}
        value={text}
        placeholder={placeholder}
        onChange={(e) => set(e.target.value)}
      />
      {text && (
        <button
          type="button"
          className="admin-searchbox__clear"
          aria-label="Tozalash"
          onClick={() => {
            set('')
            inputRef.current?.focus()
          }}
        >
          <CloseOutlined />
        </button>
      )}
    </div>
  )

  if (!buttonLabel) return box

  // Ro'yxat yozilayotganda ham filtrlanadi — tugma/Enter shunchaki tasdiqlaydi.
  return (
    <form
      className="admin-search"
      onSubmit={(e) => {
        e.preventDefault()
        onSearch?.(text)
        inputRef.current?.blur()
      }}
    >
      {box}
      <AdminButton type="submit">{buttonLabel}</AdminButton>
    </form>
  )
}

export function TableToolbar({
  placeholder = 'Izlash',
  right,
  onSearch,
}: {
  placeholder?: string
  right?: ReactNode
  onSearch?: (value: string) => void
}) {
  return (
    <div className="admin-toolbar">
      <SearchBox placeholder={placeholder} onSearch={onSearch} />
      <div className="admin-toolbar__right">{right}</div>
    </div>
  )
}

/* ============================================================
   Jadval sarlavhasi: saralash va filtr
   ============================================================ */

export type SortDir = 'asc' | 'desc'
export type SortState<K extends string> = { key: K; dir: SortDir } | null

/** `SortHeader` uchun holat: bir ustunni qayta bosish yo'nalishni almashtiradi. */
export function useTableSort<K extends string>(initial: SortState<K> = null) {
  const [sort, setSort] = useState<SortState<K>>(initial)

  const toggle = useCallback((key: K) => {
    setSort((s) => {
      if (s?.key !== key) return { key, dir: 'asc' }
      // asc → desc → saralashsiz
      return s.dir === 'asc' ? { key, dir: 'desc' } : null
    })
  }, [])

  /** Ustun qiymatini beruvchi funksiya bo'yicha ro'yxatni saralaydi. */
  const apply = useCallback(
    <T,>(list: T[], value: (row: T) => string | number | undefined | null) => {
      if (!sort) return list
      const sign = sort.dir === 'asc' ? 1 : -1
      return [...list].sort((a, b) => {
        const x = value(a) ?? ''
        const y = value(b) ?? ''
        if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign
        return String(x).localeCompare(String(y), 'uz') * sign
      })
    },
    [sort],
  )

  return { sort, toggle, apply }
}

/** Saralanadigan ustun sarlavhasi — dizayndagi ikki tomonlama o'q bilan. */
export function SortHeader<K extends string>({
  label,
  column,
  sort,
  onToggle,
}: {
  label: string
  column: K
  sort: SortState<K>
  onToggle: (key: K) => void
}) {
  const dir = sort?.key === column ? sort.dir : null

  return (
    <button
      type="button"
      className={`admin-headcell admin-headcell--btn${dir ? ' is-active' : ''}`}
      onClick={() => onToggle(column)}
      title={dir === 'asc' ? 'O‘sish bo‘yicha' : dir === 'desc' ? 'Kamayish bo‘yicha' : 'Saralash'}
    >
      <span>{label}</span>
      <span className={`admin-sorticon${dir ? ` admin-sorticon--${dir}` : ''}`} aria-hidden>
        <svg viewBox="0 0 10 15" width="10" height="15">
          <polygon className="admin-sorticon__up" points="5,0 9.5,5.5 0.5,5.5" />
          <polygon className="admin-sorticon__down" points="5,15 9.5,9.5 0.5,9.5" />
        </svg>
      </span>
    </button>
  )
}

/** Voronka tugmali ustun sarlavhasi — menyu mazmunini sahifa beradi. */
export function FilterHeader({
  label,
  active,
  width = 244,
  children,
}: {
  label: string
  active?: boolean
  width?: number
  children: (close: () => void) => ReactNode
}) {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null)
  const close = () => setAnchor(null)

  return (
    <span className="admin-headcell">
      <span>{label}</span>
      <button
        type="button"
        className={`admin-filterbtn${active ? ' is-active' : ''}`}
        aria-label={`${label} bo‘yicha filtr`}
        title={`${label} bo‘yicha filtr`}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        <FilterAltOutlined />
      </button>
      <Popover
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { className: 'admin-menu admin-filterpop', sx: { width } } }}
      >
        {children(close)}
      </Popover>
    </span>
  )
}

/** `FilterHeader` ichidagi bitta tanlovli ro'yxat. */
export function FilterOptions<V extends string>({
  value,
  options,
  onChange,
}: {
  value: V
  options: { value: V; label: string }[]
  onChange: (value: V) => void
}) {
  return (
    <div className="admin-filterlist">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`admin-filteropt${o.value === value ? ' is-active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
          {o.value === value && <CheckOutlined />}
        </button>
      ))}
    </div>
  )
}

/* ============================================================
   Holat chipi
   ============================================================ */

type StatusTone = 'success' | 'warning' | 'error' | 'neutral' | 'info'

export function StatusChip({ label, tone }: { label: string; tone: StatusTone }) {
  return <span className={`admin-chip admin-chip--${tone}`}>{label}</span>
}

/* ============================================================
   Qator amallari
   ============================================================ */

export function RowActions({
  onView,
  onViewClick,
  onEdit,
  onDelete,
}: {
  onView?: boolean
  onViewClick?: () => void
  onEdit?: () => void
  onDelete?: () => void
}) {
  return (
    <div className="admin-rowactions">
      {onView && (
        <button
          type="button"
          className="admin-actionbtn admin-actionbtn--view"
          aria-label="Ko‘rish"
          title="Ko‘rish"
          onClick={onViewClick}
        >
          <VisibilityOutlined />
        </button>
      )}
      {/* Ishlov beruvchisi berilmagan tugmani ko'rsatmaymiz. */}
      {onEdit && (
        <button
          type="button"
          className="admin-actionbtn admin-actionbtn--edit"
          aria-label="Tahrirlash"
          title="Tahrirlash"
          onClick={onEdit}
        >
          <EditOutlined />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          className="admin-actionbtn admin-actionbtn--delete"
          aria-label="O‘chirish"
          title="O‘chirish"
          onClick={onDelete}
        >
          <DeleteOutlineOutlined />
        </button>
      )}
    </div>
  )
}

/* ============================================================
   Pagination
   ============================================================ */

const PER_PAGE_OPTIONS = [10, 20, 50, 100]

/** Dizayndagi «Bir sahifada:10  1 2 3 … 15  Keyingi» bloki. */
export function PageControls({
  page,
  pages,
  perPage = 10,
  onPage,
  onPerPage,
}: {
  page: number
  pages: number
  perPage?: number
  onPage?: (page: number) => void
  onPerPage?: (perPage: number) => void
}) {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null)

  // 1 2 3 … oxirgi ko'rinishi: joriy sahifa atrofidagi oyna.
  const numbers: (number | 'dots')[] = []
  const total = Math.max(pages, 1)
  if (total <= 6) {
    for (let i = 1; i <= total; i++) numbers.push(i)
  } else {
    const start = Math.min(Math.max(page - 1, 1), total - 3)
    for (let i = start; i < start + 3; i++) numbers.push(i)
    numbers.push('dots')
    numbers.push(total)
  }

  return (
    <div className="admin-pagination__pages">
      <button
        type="button"
        className={`admin-perpage${anchor ? ' admin-perpage--open' : ''}`}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        Bir sahifada:{perPage}
        <KeyboardArrowDownOutlined />
      </button>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { className: 'admin-menu' } }}
      >
        {PER_PAGE_OPTIONS.map((n) => (
          <MenuItem
            key={n}
            selected={n === perPage}
            onClick={() => {
              onPerPage?.(n)
              setAnchor(null)
            }}
          >
            {n} ta
          </MenuItem>
        ))}
      </Menu>

      {numbers.map((n, i) =>
        n === 'dots' ? (
          <button key={`dots-${i}`} type="button" className="admin-pagenum admin-pagenum--dots" disabled>
            …
          </button>
        ) : (
          <button
            key={n}
            type="button"
            className={`admin-pagenum${n === page ? ' is-active' : ''}`}
            aria-current={n === page ? 'page' : undefined}
            onClick={() => onPage?.(n)}
          >
            {n}
          </button>
        ),
      )}

      <button
        type="button"
        className="admin-pagenum admin-pagenum--nav"
        disabled={page >= total}
        onClick={() => onPage?.(page + 1)}
      >
        Keyingi
      </button>
    </div>
  )
}

/** Jadval usti/osti qatori: natija hisobi + XLS + sahifalash. */
export function Pagination({
  from,
  to,
  total,
  page = 1,
  pages = 1,
  perPage = 10,
  onPage,
  onPerPage,
  onExport,
  showInfo = true,
}: {
  from: number
  to: number
  total: number
  page?: number
  pages?: number
  perPage?: number
  onPage?: (page: number) => void
  onPerPage?: (perPage: number) => void
  onExport?: () => void
  showInfo?: boolean
}) {
  return (
    <div className="admin-pagination">
      {showInfo && (
        <span className="admin-pagination__info">
          Sahifada {from}-{to} gacha. Umumiy {total}ta
          {onExport && (
            <button type="button" className="admin-xls" onClick={onExport}>
              <span className="admin-xls__icon">X</span>({total}) Yuklab olish .XLS
            </button>
          )}
        </span>
      )}
      <PageControls
        page={page}
        pages={pages}
        perPage={perPage}
        onPage={onPage}
        onPerPage={onPerPage}
      />
    </div>
  )
}

/**
 * Dizayndagi ro'yxat sahifasi tuzilishi:
 * sarlavha + breadcrumb → sahifalash → qidiruv → jadval kartasi → sahifalash.
 */
export function ListPage({
  title,
  crumbs,
  action,
  searchPlaceholder,
  searchButton,
  onSearch,
  filters,
  pager,
  onExport,
  children,
}: {
  title: string
  crumbs: string[]
  action?: ReactNode
  searchPlaceholder?: string
  /** Dizayndagi «Izlash» tugmasi — berilmasa faqat qidiruv maydoni chiqadi. */
  searchButton?: string
  onSearch?: (value: string) => void
  filters?: ReactNode
  pager?: {
    page: number
    pages: number
    perPage: number
    from: number
    to: number
    total: number
    setPage: (n: number) => void
    setPerPage: (n: number) => void
  }
  onExport?: () => void
  children: ReactNode
}) {
  const bar = pager && (
    <Pagination
      page={pager.page}
      pages={pager.pages}
      perPage={pager.perPage}
      from={pager.from}
      to={pager.to}
      total={pager.total}
      onPage={pager.setPage}
      onPerPage={pager.setPerPage}
      onExport={onExport}
    />
  )

  return (
    <>
      <PageHeader crumbs={crumbs} title={title} homeLabel="" action={action} />
      {bar}
      {(onSearch || filters) && (
        <div className="admin-toolbar">
          {onSearch && (
            <SearchBox
              placeholder={searchPlaceholder}
              onSearch={onSearch}
              buttonLabel={searchButton}
            />
          )}
          {filters && <div className="admin-toolbar__right">{filters}</div>}
        </div>
      )}
      <div className="admin-card">{children}</div>
      {bar}
    </>
  )
}

/* ============================================================
   Dialoglar
   ============================================================ */

/** Forma dialoglari uchun umumiy qobiq (sarlavha + X + tana + pastki qator). */
export function AdminDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 'sm',
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  maxWidth?: 'xs' | 'sm' | 'md'
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={maxWidth}
      className="admin-dialog"
      transitionDuration={{ enter: 260, exit: 160 }}
      slots={{ transition: Grow }}
    >
      <div className="admin-dialog__head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <button type="button" className="admin-dialog__close" aria-label="Yopish" onClick={onClose}>
          <CloseOutlined />
        </button>
      </div>
      <div className="admin-dialog__body">{children}</div>
      {footer && <div className="admin-dialog__foot">{footer}</div>}
    </Dialog>
  )
}

/** Label + input/textarea + xato matni. */
export function Field({
  label,
  error,
  hint,
  children,
  textarea,
}: {
  label: string
  error?: string
  hint?: string
  children: ReactNode
  textarea?: boolean
}) {
  return (
    <div
      className={[
        'admin-field',
        textarea ? 'admin-field--textarea' : '',
        error ? 'admin-field--error' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <label>{label}</label>
      <div className="admin-field__control">{children}</div>
      {(error || hint) && <span className="admin-field__hint">{error || hint}</span>}
    </div>
  )
}

/** Backend rolni «STUDENT» deb qaytaradi — dizaynda «Student». */
export function formatRole(role?: string, fallback = 'STUDENT') {
  const value = role || fallback
  return value.charAt(0) + value.slice(1).toLowerCase()
}

/** Ko'rish oynasidagi «izoh + qiymat» juftligi. */
export function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="admin-detail__row">
      <span className="admin-detail__label">{label}</span>
      <span className="admin-detail__value">{value}</span>
    </div>
  )
}

type AlertTone = 'danger' | 'success' | 'info'

function AlertIcon({ tone }: { tone: AlertTone }) {
  if (tone === 'danger') {
    return (
      <span className="admin-alert__icon" aria-hidden>
        <svg viewBox="0 0 48 48" width="40" height="40">
          <path
            d="M24 11c-4.2 0-7 2.6-7 6.4h4.6c0-1.5 1-2.4 2.4-2.4s2.4.9 2.4 2.2c0 1.2-.6 1.9-2.1 2.9-1.9 1.3-3 2.5-3 5v1.4h4.4v-1c0-1.4.5-2.1 2.2-3.2 2.1-1.4 3.2-3 3.2-5.4C31.1 13.5 28.2 11 24 11Z"
            fill="#fff"
          />
          <circle cx="24" cy="33.5" r="2.7" fill="#fff" />
        </svg>
      </span>
    )
  }
  return (
    <span className="admin-alert__icon" aria-hidden>
      <svg viewBox="0 0 48 48" width="40" height="40">
        <polyline className="admin-alert__check" points="14,24.5 21,31.5 34,17.5" />
      </svg>
    </span>
  )
}

/** «Siz rostdan ham o'chirmoqchimisiz?» — dizayndagi tasdiq oynasi. */
export function ConfirmDialog({
  open,
  title = 'Siz rostdan ham o’chirmoqchimisiz?',
  text,
  confirmLabel = 'O’chirish',
  cancelLabel = 'Bekor qilish',
  loading,
  tone = 'danger',
  onConfirm,
  onCancel,
}: {
  open: boolean
  title?: string
  text?: string
  confirmLabel?: string
  cancelLabel?: string
  loading?: boolean
  tone?: AlertTone
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      className="admin-dialog"
      maxWidth="xs"
      fullWidth
      transitionDuration={{ enter: 260, exit: 160 }}
      slots={{ transition: Grow }}
    >
      <div className={`admin-alert admin-alert--${tone}`}>
        <AlertIcon tone={tone} />
        <h2 className="admin-alert__title">{title}</h2>
        {text && <p className="admin-alert__text">{text}</p>}
        <div className="admin-alert__actions">
          <AdminButton variant="outline" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </AdminButton>
          <AdminButton onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </AdminButton>
        </div>
      </div>
    </Dialog>
  )
}

/** «Muvaffaqiyatli qo'shildi» — natija oynasi. */
export function ResultDialog({
  open,
  title,
  tone = 'success',
  onClose,
  closeLabel = 'Yopish',
}: {
  open: boolean
  title: string
  tone?: AlertTone
  onClose: () => void
  closeLabel?: string
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      className="admin-dialog"
      maxWidth="xs"
      fullWidth
      transitionDuration={{ enter: 260, exit: 160 }}
      slots={{ transition: Grow }}
    >
      <div className={`admin-alert admin-alert--${tone}`}>
        <AlertIcon tone={tone} />
        <h2 className="admin-alert__title">{title}</h2>
        <div className="admin-alert__actions">
          <AdminButton onClick={onClose} size="sm">
            {closeLabel}
          </AdminButton>
        </div>
      </div>
    </Dialog>
  )
}

type ConfirmRequest = {
  title?: string
  text?: string
  confirmLabel?: string
  successText?: string
  /** Xato bo'lsa `throw` qiling — shunda muvaffaqiyat oynasi chiqmaydi. */
  run: () => Promise<unknown> | unknown
}

/**
 * `window.confirm` o'rniga dizayndagi modal.
 * Sahifada: `const { ask, node } = useConfirm()` → `{node}` ni JSX'ga qo'shing.
 */
export function useConfirm() {
  const [request, setRequest] = useState<ConfirmRequest | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<string | null>(null)

  const ask = useCallback((req: ConfirmRequest) => setRequest(req), [])

  const handleConfirm = async () => {
    if (!request) return
    setBusy(true)
    try {
      await request.run()
      setRequest(null)
      setDone(request.successText ?? 'Muvaffaqiyatli o’chirildi')
    } catch {
      // Xato matnini sahifaning o'zi ko'rsatadi — bu yerda faqat oynani yopamiz.
      setRequest(null)
    } finally {
      setBusy(false)
    }
  }

  const node = (
    <>
      <ConfirmDialog
        open={Boolean(request)}
        title={request?.title}
        text={request?.text}
        confirmLabel={request?.confirmLabel}
        loading={busy}
        onConfirm={handleConfirm}
        onCancel={() => !busy && setRequest(null)}
      />
      <ResultDialog open={Boolean(done)} title={done ?? ''} onClose={() => setDone(null)} />
    </>
  )

  return { ask, node }
}

/** Muvaffaqiyat oynasini boshqarish uchun kichik yordamchi. */
export function useResultDialog() {
  const [title, setTitle] = useState<string | null>(null)
  const show = useCallback((text: string) => setTitle(text), [])
  const node = (
    <ResultDialog open={Boolean(title)} title={title ?? ''} onClose={() => setTitle(null)} />
  )
  return { show, node }
}

/* ============================================================
   Yuklanish / xato / bo'sh holat
   ============================================================ */

function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="admin-skeleton" aria-busy="true" aria-label="Yuklanmoqda">
      <div className="admin-skel admin-skel--head" />
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="admin-skel"
          style={{ animationDelay: `${i * 90}ms`, opacity: 1 - i * 0.08 }}
        />
      ))}
    </div>
  )
}

export function DataState({
  loading,
  error,
  empty,
  emptyText = 'Ma’lumot topilmadi',
  onRetry,
  skeletonRows,
  children,
}: {
  loading: boolean
  error: string | null
  empty?: boolean
  emptyText?: ReactNode
  onRetry?: () => void
  skeletonRows?: number
  children: ReactNode
}) {
  if (loading) return <TableSkeleton rows={skeletonRows} />

  if (error) {
    return (
      <div className="admin-datastate admin-datastate--error">
        <span className="admin-empty__icon" style={{ background: '#fdecec', color: '#d92d20' }}>
          <ErrorOutlineOutlined />
        </span>
        <span>{error}</span>
        {onRetry && (
          <AdminButton variant="outline" size="sm" onClick={onRetry} startIcon={<RefreshOutlined />}>
            Qayta urinish
          </AdminButton>
        )}
      </div>
    )
  }

  if (empty) {
    return (
      <div className="admin-datastate">
        <span className="admin-empty__icon">
          <InboxOutlined />
        </span>
        {emptyText}
      </div>
    )
  }

  return <>{children}</>
}

/* ============================================================
   Ro'yxat yordamchilari
   ============================================================ */

/** Mijoz tomonida sahifalash — dizayndagi ustki/pastki bloklarni to'ldiradi. */
export function usePagedList<T>(list: T[], defaultPerPage = 10) {
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(defaultPerPage)

  const pages = Math.max(1, Math.ceil(list.length / perPage))
  const current = Math.min(page, pages)
  const from = list.length === 0 ? 0 : (current - 1) * perPage + 1
  const to = Math.min(current * perPage, list.length)

  return {
    page: current,
    pages,
    perPage,
    total: list.length,
    from,
    to,
    rows: list.slice((current - 1) * perPage, current * perPage),
    setPage,
    setPerPage: (n: number) => {
      setPerPage(n)
      setPage(1)
    },
    reset: () => setPage(1),
  }
}

/**
 * Jadvalni .XLS qilib yuklab beradi (Excel HTML jadvalni o'qiydi) —
 * dizayndagi "Yuklab olish .XLS" tugmasi shuni chaqiradi.
 */
export function exportXls(filename: string, headers: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) =>
    String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8" /></head><body>
    <table border="1">
      <thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${esc(c ?? '')}</td>`).join('')}</tr>`)
        .join('')}</tbody>
    </table></body></html>`

  const url = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.xls`
  a.click()
  URL.revokeObjectURL(url)
}

/** Jadval qatorlarini navbat bilan chiqarish uchun style yordamchisi. */
export function rowStagger(index: number): CSSProperties {
  return {
    animation: 'admin-row-in 0.34s cubic-bezier(0.16,1,0.3,1) both',
    animationDelay: `${Math.min(index, 12) * 35}ms`,
  }
}

/** Raqamni 0 dan qiymatgacha yumshoq sanaydi (stat kartalari uchun). */
export function useCountUp(value: number, duration = 900) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1)
      // easeOutExpo
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p)
      setDisplay(Math.round(value * eased))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return display
}
