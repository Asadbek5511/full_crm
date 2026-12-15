import { createContext } from 'react'
import type { Lang } from './dictionary'

export type LanguageValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  /** O'zbekcha matnni joriy tilga o'giradi. */
  t: (text: string) => string
}

export const LanguageContext = createContext<LanguageValue | null>(null)
