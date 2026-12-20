import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { useLang } from '../i18n/LanguageContext'
import { useAuth } from '../auth/AuthContext'

export default function Register() {
  const { t, lang } = useLang()
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        password: form.password,
        language: lang,
      })
      navigate('/dashboard')
    } catch (err) {
      if (err.status === 409) setError(t.auth.errEmailUsed)
      else if (err.status === 400) setError(t.auth.errInvalid)
      else if (err.status === 0) setError(t.auth.errNetwork)
      else setError(t.auth.errGeneric)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <h1><UserPlus size={26} /> {t.auth.registerTitle}</h1>
        {error && <div className="error-box" role="alert">{error}</div>}

        <label className="field">
          <span>{t.auth.fullName}</span>
          <input required maxLength={150} value={form.fullName} onChange={set('fullName')} autoComplete="name" />
        </label>
        <label className="field">
          <span>{t.auth.email}</span>
          <input type="email" required value={form.email} onChange={set('email')} autoComplete="email" />
        </label>
        <label className="field">
          <span>{t.auth.phone}</span>
          <input type="tel" maxLength={30} value={form.phone} onChange={set('phone')} autoComplete="tel" />
        </label>
        <label className="field">
          <span>{t.auth.password}</span>
          <input type="password" required minLength={8} value={form.password} onChange={set('password')} autoComplete="new-password" />
          <small>{t.auth.passwordHint}</small>
        </label>

        <button className="btn btn-primary full" disabled={busy}>
          {busy ? t.auth.wait : t.auth.registerBtn}
        </button>
        <p className="auth-alt">{t.auth.haveAccount} <Link to="/login">{t.nav.login}</Link></p>
      </form>
    </div>
  )
}