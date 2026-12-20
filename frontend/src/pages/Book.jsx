import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { CalendarCheck } from 'lucide-react'
import { api } from '../api'
import { useLang } from '../i18n/LanguageContext'
import { useAuth } from '../auth/AuthContext'

function todayStr() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return d.getFullYear() + '-' + m + '-' + day
}

export default function Book() {
  const { id } = useParams()
  const { t } = useLang()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [doctor, setDoctor] = useState(null)
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState([])
  const [time, setTime] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api('/api/public/doctors')
      .then((list) => setDoctor(list.find((d) => String(d.id) === id) || false))
      .catch(() => setDoctor(false))
  }, [id])

  useEffect(() => {
    if (!date) return
    let off = false
    api('/api/public/doctors/' + id + '/slots?date=' + date)
      .then((s) => { if (!off) { setSlots(s); setTime('') } })
      .catch(() => { if (!off) setSlots([]) })
    return () => { off = true }
  }, [id, date])

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'PATIENT') {
    return <div className="center-page"><div><p>{t.book.onlyPatient}</p></div></div>
  }
  if (doctor === false) {
    return <div className="center-page"><div><p>{t.book.notFound}</p><Link to="/doctors" className="btn btn-outline" style={{ marginTop: 14 }}>{t.book.back}</Link></div></div>
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await api('/api/appointments', {
        method: 'POST',
        token: user.token,
        body: { doctorId: Number(id), date, time, reason: reason.trim() || null },
      })
      navigate('/dashboard')
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/login') }
      else if (err.status === 409) {
        setError(t.book.taken)
        api('/api/public/doctors/' + id + '/slots?date=' + date).then(setSlots).catch(() => {})
        setTime('')
      } else if (err.status === 400) setError(t.auth.errInvalid)
      else if (err.status === 0) setError(t.auth.errNetwork)
      else setError(t.auth.errGeneric)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card wide" onSubmit={submit}>
        <h1><CalendarCheck size={26} /> {t.book.title}</h1>
        {doctor && <p className="muted" style={{ marginBottom: 16 }}>{t.book.doctor}: <strong>{doctor.fullName}</strong></p>}
        {error && <div className="error-box" role="alert">{error}</div>}

        <label className="field">
          <span>{t.book.date}</span>
          <input type="date" required min={todayStr()} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>

        <div className="field">
          <span>{t.book.time}</span>
          {!date && <p className="muted">{t.book.pickDate}</p>}
          {date && slots.length === 0 && <p className="muted">{t.book.noSlots}</p>}
          <div className="slots">
            {slots.map((s) => (
              <button type="button" key={s} className={'slot' + (time === s ? ' selected' : '')} onClick={() => setTime(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          <span>{t.book.reason}</span>
          <input maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
        </label>

        <button className="btn btn-primary full" disabled={busy || !date || !time}>
          {busy ? t.auth.wait : t.book.confirm}
        </button>
      </form>
    </div>
  )
}