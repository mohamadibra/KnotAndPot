import en from './en.json'
import ar from './ar.json'

export type Locale = 'en' | 'ar'
export type TranslationDict = typeof en

const dictionaries: Record<Locale, TranslationDict> = { en, ar: ar as unknown as TranslationDict }

export function getDictionary(locale: Locale): TranslationDict {
  return dictionaries[locale] ?? dictionaries.en
}
