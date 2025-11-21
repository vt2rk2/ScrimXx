'use client'

import React from 'react'
import { getLanguage, setLanguage, Language } from '@/lib/i18n'
import { LanguageIcon } from './icons'

export default function LanguageSwitcher() {
  const [lang, setLang] = React.useState<Language>('en')
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    setLang(getLanguage())
  }, [])

  const toggleLanguage = () => {
    if (typeof window === 'undefined') return
    const newLang: Language = lang === 'ar' ? 'en' : 'ar'
    setLanguage(newLang)
    setLang(newLang)
    window.location.reload() // Reload to apply RTL/LTR
  }

  if (!mounted) {
    return (
      <div className="px-3 py-1.5 rounded-lg bg-black/50 border border-purple-500/30 text-purple-300 text-sm font-semibold flex items-center gap-2">
        <LanguageIcon className="w-4 h-4" />
        EN
      </div>
    )
  }

  return (
    <button
      onClick={toggleLanguage}
      className="px-3 py-1.5 rounded-lg bg-black/50 border border-purple-500/30 text-purple-300 hover:text-purple-200 hover:border-purple-400/50 hover:bg-purple-900/20 transition-all duration-300 text-sm font-semibold flex items-center gap-2"
      title={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
    >
      <LanguageIcon className="w-4 h-4" />
      {lang === 'ar' ? 'EN' : 'AR'}
    </button>
  )
}

