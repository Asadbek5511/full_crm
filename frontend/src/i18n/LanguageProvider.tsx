import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LanguageContext, type LanguageValue } from './context'
import { translate, type Lang } from './dictionary'

const STORAGE_KEY = 'itlive-lang'

function readLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved === 'ru' || saved === 'en' ? saved : 'uz'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readLang)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang)
    document.documentElement.lang = lang
  }, [lang])

  const t = useCallback((text: string) => translate(text, lang), [lang])

  const value = useMemo<LanguageValue>(() => ({ lang, setLang, t }), [lang, t])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
