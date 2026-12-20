import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, MapPin, Phone } from 'lucide-react'
import { api } from '../api'
import { useLang } from '../i18n/LanguageContext'

export default function Hospitals() {
  const { t, lang } = useLang()
  const [list, setList] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    api('/api/public/hospitals').then(setList).catch(() => setFailed(true))
  }, [])

  return (
    <div className="container page">
      <h1 className="page-title">{t.hosp.title}</h1>
      {failed && <div className="error-box">{t.hosp.error}</div>}
      {!list && !failed && <p>{t.hosp.loading}</p>}
      {list && list.length === 0 && <p>{t.hosp.empty}</p>}
      <div className="cards">
        {list && list.map((h) => (
          <div className="card" key={h.id}>
            <Building2 size={30} className="card-icon" />
            <h3>{lang === 'am' ? h.nameAm : h.nameEn}</h3>
            <p><MapPin size={16} /> {h.city}{h.address ? ', ' + h.address : ''}</p>
            {h.phone && <p><Phone size={16} /> {h.phone}</p>}
            <Link to={'/doctors?hospitalId=' + h.id} className="btn btn-primary">{t.hosp.viewDoctors}</Link>
          </div>
        ))}
      </div>
    </div>
  )
}