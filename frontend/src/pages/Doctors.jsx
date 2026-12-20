import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { api } from '../api'
import { useLang } from '../i18n/LanguageContext'

export default function Doctors() {
  const { t, lang } = useLang()
  const [params, setParams] = useSearchParams()
  const hospitalId = params.get('hospitalId') || ''
  const [hospitals, setHospitals] = useState([])
  const [list, setList] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    api('/api/public/hospitals').then(setHospitals).catch(() => setFailed(true))
  }, [])

  useEffect(() => {
    const q = hospitalId ? '?hospitalId=' + encodeURIComponent(hospitalId) : ''
    api('/api/public/doctors' + q).then(setList).catch(() => setFailed(true))
  }, [hospitalId])

  const hospitalName = (id) => {
    const h = hospitals.find((x) => x.id === id)
    return h ? (lang === 'am' ? h.nameAm : h.nameEn) : ''
  }

  return (
    <div className="container page">
      <h1 className="page-title">{t.docs.title}</h1>

      <label className="field filter">
        <span>{t.docs.filter}</span>
        <select value={hospitalId} onChange={(e) => setParams(e.target.value ? { hospitalId: e.target.value } : {})}>
          <option value="">{t.docs.allHospitals}</option>
          {hospitals.map((h) => (
            <option key={h.id} value={h.id}>{lang === 'am' ? h.nameAm : h.nameEn}</option>
          ))}
        </select>
      </label>

      {failed && <div className="error-box">{t.hosp.error}</div>}
      {!list && !failed && <p>{t.hosp.loading}</p>}
      {list && list.length === 0 && <p>{t.docs.empty}</p>}

      <div className="cards">
        {list && list.map((d) => (
          <div className="card" key={d.id}>
            <UserRound size={30} className="card-icon" />
            <h3>{d.fullName}</h3>
            <p className="muted">{(lang === 'am' && d.specialtyAm) || d.specialtyEn || ''}</p>
            <p className="muted">{hospitalName(d.hospitalId)}</p>
            <p><strong>{t.docs.fee}:</strong> {d.feeEtb} {t.docs.etb}</p>
            <Link to={'/book/' + d.id} className="btn btn-primary">{t.docs.book}</Link>
          </div>
        ))}
      </div>
    </div>
  )
}