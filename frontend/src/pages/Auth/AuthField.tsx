import { useId, useState } from 'react'
import TextField from '@mui/material/TextField'
import type { TextFieldProps } from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'

type AuthFieldProps = Omit<TextFieldProps, 'label' | 'variant'> & { label: string }

/** Label maydon ustida turadigan input — dizayndagi barcha auth formalari uchun. */
export function AuthField({ label, ...props }: AuthFieldProps) {
  const id = useId()

  return (
    <div className="auth__field">
      <label className="auth__label" htmlFor={id}>
        {label}
      </label>
      <TextField id={id} fullWidth {...props} />
    </div>
  )
}

/** Ko‘z ikonkasi orqali ochib-yopiladigan parol maydoni. */
export function AuthPasswordField({ label, ...props }: AuthFieldProps) {
  const [show, setShow] = useState(false)

  return (
    <AuthField
      label={label}
      placeholder="••••••••"
      {...props}
      type={show ? 'text' : 'password'}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShow((v) => !v)}
                edge="end"
                size="small"
                tabIndex={-1}
                aria-label={show ? 'Parolni yashirish' : 'Parolni ko’rsatish'}
              >
                {show ? (
                  <VisibilityOffOutlined fontSize="small" />
                ) : (
                  <VisibilityOutlined fontSize="small" />
                )}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}
