import { useContext } from 'react'
import { LanguageContext, type LanguageValue } from './context'

export function useLang(): LanguageValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLang LanguageProvider ichida ishlatilishi kerak')
  return ctx
}
