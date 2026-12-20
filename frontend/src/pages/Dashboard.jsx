import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../api'
import { useLang } from '../i18n/LanguageContext'
import { useAuth } from '../auth/AuthContext'

function todayStr() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return d.getFullYear() + '-' + m + '-' + day
}

function RescheduleBox({ appt, token, onDone, onClose }) {
  const { t } = useLang()
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState([])
  const [time, setTime] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!date) return
    let off = false
    api('/api/public/doctors/' + appt.doctorId + '/slots?date=' + date)
      .then((s) => { if (!off) { setSlots(s); setTime('') } })
      .catch(() => { if (!off) setSlots([]) })
    return () => { off = true }
  }, [appt.doctorId, date])

  const save = async () => {
    setError('')
    try {
      await api('/api/appointments/' + appt.id + '/reschedule', { method: 'PATCH', token, body: { date, time } })
      onDone()
    } catch (err) {
      setError(err.status === 409 ? t.book.taken : t.auth.errGeneric)
    }
  }

  return (
    <div className="move-box">
      {error && <div className="error-box">{error}</div>}
      <input type="date" min={todayStr()} value={date} onChange={(e) => setDate(e.target.value)} />
      <div className="slots">
        {date && slots.length === 0 && <span className="muted">{t.book.noSlots}</span>}
        {slots.map((s) => (
          <button type="button" key={s} className={'slot' + (time === s ? ' selected' : '')} onClick={() => setTime(s)}>{s}</button>
        ))}
      </div>
      <div className="row-actions">
        <button className="btn btn-primary small" disabled={!date || !time} onClick={save}>{t.my.save}</button>
        <button className="btn btn-outline small" onClick={onClose}>{t.my.close}</button>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { t, lang } = useLang()
  const { user, logout } = useAuth()
  const [appts, setAppts] = useState(null)
  const [notes, setNotes] = useState([])
  const [moving, setMoving] = useState(null)
  const [error, setError] = useState('')

  const token = user ? user.token : null

  const load = useCallback(async () => {
    if (!token) return
    try {
      const [a, n] = await Promise.all([
        api('/api/appointments/mine', { token }),
        api('/api/notifications', { token }),
      ])
      setAppts(a)
      setNotes(n)
    } catch (err) {
      if (err.status === 401) logout()
      else setError(t.auth.errNetwork)
    }
  }, [token, logout, t.auth.errNetwork])

  useEffect(() => { load() }, [load])

  if (!user) return <Navigate to="/login" replace />

  const act = async (path, body) => {
    setError('')
    try {
      await api(path, { method: 'PATCH', token, body })
      setMoving(null)
      await load()
    } catch (err) {
      if (err.status === 401) logout()
      else setError(t.auth.errGeneric)
    }
  }

  const cancel = (id) => {
    if (window.confirm(t.my.confirmCancel)) act('/api/appointments/' + id + '/cancel')
  }

  const isPatient = user.role === 'PATIENT'

  return (
    <div className="container page">
      <h1 className="page-title">{t.dash.welcome}, {user.fullName}</h1>
      <p className="muted">{t.dash.role}: {t.roles[user.role]}</p>

      <div className="dash-grid">
        <section>
          <div className="section-head">
            <h2>{t.my.title}</h2>
            {isPatient && <Link to="/doctors" className="btn btn-primary small">{t.my.bookNew}</Link>}
          </div>
          {error && <div className="error-box">{error}</div>}
          {appts && appts.length === 0 && <p>{t.my.empty}</p>}
          {appts && appts.map((a) => {
            const open = a.status === 'PENDING' || a.status === 'CONFIRMED'
            return (
              <div className="appt" key={a.id}>
                <div className="appt-top">
                  <strong>{a.date} &nbsp; {a.time}</strong>
                  <span className={'badge st-' + a.status}>{t.status[a.status]}</span>
                </div>
                <div className="muted">
                  {isPatient ? t.my.doctor + ': ' + a.doctorName : t.my.patient + ': ' + a.patientName + ' / ' + t.my.doctor + ': ' + a.doctorName}
                </div>
                <div className="muted">{lang === 'am' ? a.hospitalAm : a.hospitalEn} - {lang === 'am' ? a.departmentAm : a.departmentEn}</div>
                {a.reason && <div className="muted">{a.reason}</div>}
                <div className="row-actions">
                  {open && <button className="btn btn-outline small" onClick={() => cancel(a.id)}>{t.my.cancel}</button>}
                  {open && isPatient && <button className="btn btn-outline small" onClick={() => setMoving(moving === a.id ? null : a.id)}>{t.my.move}</button>}
                  {!isPatient && a.status === 'PENDING' && <button className="btn btn-primary small" onClick={() => act('/api/appointments/' + a.id + '/status', { status: 'CONFIRMED' })}>{t.my.confirm}</button>}
                  {!isPatient && a.status === 'CONFIRMED' && <button className="btn btn-primary small" onClick={() => act('/api/appointments/' + a.id + '/status', { status: 'COMPLETED' })}>{t.my.complete}</button>}
                </div>
                {moving === a.id && <RescheduleBox appt={a} token={token} onDone={() => { setMoving(null); load() }} onClose={() => setMoving(null)} />}
              </div>
            )
          })}
        </section>

        <aside>
          <h2>{t.my.notifications}</h2>
          {notes.length === 0 && <p className="muted">{t.my.noNotifications}</p>}
          {notes.map((n) => (
            <div className={'note' + (n.read ? ' read' : '')} key={n.id}>
              <div>{lang === 'am' ? n.messageAm : n.messageEn}</div>
              <small className="muted">{n.createdAt}</small>
              {!n.read && <button className="link-btn" onClick={() => act('/api/notifications/' + n.id + '/read')}>{t.my.markRead}</button>}
            </div>
          ))}
        </aside>
      </div>
    </div>
  )
}