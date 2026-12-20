import { createContext, useContext, useEffect, useState } from 'react'
import { translations } from './translations'
import { extra } from './extra'
import { adminText } from './admin'
import { scheduleText } from './schedule'

const LanguageContext = createContext(null)

function getInitialLang() {
  try {
    const saved = localStorage.getItem('helacare-lang')
    if (saved === 'en' || saved === 'am') return saved
  } catch {
    // storage not available: use default
  }
  return 'en'
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(getInitialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem('helacare-lang', lang)
    } catch {
      // ignore
    }
  }, [lang])

  const toggleLang = () => setLang((l) => (l === 'en' ? 'am' : 'en'))
  const t = { ...translations[lang], ...extra[lang], adm: adminText[lang], sch: scheduleText[lang] }

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLang() {
  return useContext(LanguageContext)
}