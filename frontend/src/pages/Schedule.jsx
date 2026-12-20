import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api } from '../api'
import { useLang } from '../i18n/LanguageContext'
import { useAuth } from '../auth/AuthContext'

export default function Schedule() {
  const { t } = useLang()
  const { user, logout } = useAuth()
  const token = user ? user.token : null
  const [rows, setRows] = useState(null)
  const [form, setForm] = useState({ dayOfWeek: '1', startTime: '08:00', endTime: '12:00', slotMinutes: '30' })
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!token) return
    try {
      setRows(await api('/api/doctor/schedules', { token }))
    } catch (err) {
      if (err.status === 401) logout()
    }
  }, [token, logout])

  useEffect(() => { load() }, [load])

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'DOCTOR') return <div className="center-page"><div><p>{t.sch.forbidden}</p></div></div>

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const add = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api('/api/doctor/schedules', {
        method: 'POST', token,
        body: { dayOfWeek: Number(form.dayOfWeek), startTime: form.startTime, endTime: form.endTime, slotMinutes: Number(form.slotMinutes) },
      })
      load()
    } catch (err) {
      setError(err.status === 409 ? t.sch.conflict : err.status === 400 ? t.sch.bad : t.auth.errGeneric)
    }
  }

  const remove = async (id) => {
    try {
      await api('/api/doctor/schedules/' + id, { method: 'DELETE', token })
      load()
    } catch {
      setError(t.auth.errGeneric)
    }
  }

  return (
    <div className="container page">
      <h1 className="page-title">{t.sch.title}</h1>
      <div className="dash-grid">
        <section>
          {rows && rows.length === 0 && <p>{t.sch.empty}</p>}
          {rows && rows.map((r) => (
            <div className="appt" key={r.id}>
              <div className="appt-top">
                <strong>{t.sch.days[r.dayOfWeek]}: {r.startTime} - {r.endTime}</strong>
                <button className="btn btn-outline small" onClick={() => remove(r.id)}>{t.sch.remove}</button>
              </div>
              <div className="muted">{r.slotMinutes} min</div>
            </div>
          ))}
        </section>
        <aside>
          <form className="auth-card wide admin-card" onSubmit={add}>
            <h2>{t.sch.add}</h2>
            {error && <div className="error-box">{error}</div>}
            <label className="field"><span>{t.sch.day}</span>
              <select value={form.dayOfWeek} onChange={set('dayOfWeek')}>
                {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{t.sch.days[n]}</option>)}
              </select>
            </label>
            <label className="field"><span>{t.sch.start}</span>
              <input type="time" required value={form.startTime} onChange={set('startTime')} />
            </label>
            <label className="field"><span>{t.sch.end}</span>
              <input type="time" required value={form.endTime} onChange={set('endTime')} />
            </label>
            <label className="field"><span>{t.sch.slot}</span>
              <input type="number" min="5" max="180" required value={form.slotMinutes} onChange={set('slotMinutes')} />
            </label>
            <button className="btn btn-primary full">{t.sch.save}</button>
          </form>
        </aside>
      </div>
    </div>
  )
}