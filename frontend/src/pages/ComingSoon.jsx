import { useLang } from '../i18n/LanguageContext'

export default function ComingSoon() {
  const { t } = useLang()
  return (
    <div className="center-page">
      <div>
        <h1>{t.soon.title}</h1>
        <p>{t.soon.text}</p>
      </div>
    </div>
  )
}