import { en } from './en'
import { ru } from './ru'

export const locales = {
  en,
  ru,
}

export type LocaleKey = keyof typeof en
export type Locale = keyof typeof locales

export function useTranslation(language: Locale) {
  return {
    t: (key: string) => {
      const keys = key.split('.')
      let value: any = locales[language]
      
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k]
        } else {
          return key // Return key if translation not found
        }
      }
      
      return typeof value === 'string' ? value : key
    },
    language,
  }
}

