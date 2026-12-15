import { useEffect, useState } from 'react'

const STORAGE_KEY = 'itlive-theme'

export function useDarkMode() {
  const [dark, setDark] = useState(() => localStorage.getItem(STORAGE_KEY) === 'dark')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light')
    // `.lp` ostidagi body ko‘rinib qolmasligi uchun uni ham bo‘yaymiz.
    document.body.classList.toggle('lp-body-dark', dark)
    return () => document.body.classList.remove('lp-body-dark')
  }, [dark])

  return { dark, toggleDark: () => setDark((v) => !v) }
}
