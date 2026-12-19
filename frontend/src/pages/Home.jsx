import { Link } from 'react-router-dom'
import { CalendarCheck, Stethoscope, ShieldCheck, Languages } from 'lucide-react'
import { useLang } from '../i18n/LanguageContext'

const icons = [CalendarCheck, Stethoscope, ShieldCheck, Languages]

export default function Home() {
  const { t } = useLang()
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>{t.hero.title}</h1>
            <p>{t.hero.subtitle}</p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-gold">{t.hero.cta}</Link>
              <Link to="/hospitals" className="btn btn-outline">{t.hero.secondary}</Link>
            </div>
          </div>
          <div className="hero-card">
            <h3>{t.hero.howTitle}</h3>
            {[t.hero.step1, t.hero.step2, t.hero.step3].map((s, i) => (
              <div className="step" key={i}>
                <span className="step-num">{i + 1}</span>
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>{t.features.title}</h2>
          <div className="features">
            {t.features.items.map((f, i) => {
              const Icon = icons[i]
              return (
                <div className="feature" key={i}>
                  <Icon size={32} />
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}