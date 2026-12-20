import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import { useLang } from '../i18n/LanguageContext'
import { useAuth } from '../auth/AuthContext'

export default function Login() {
  const { t } = useLang()
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(email.trim(), password)
      navigate('/dashboard')
    } catch (err) {
      if (err.status === 401) setError(t.auth.errBadLogin)
      else if (err.status === 0) setError(t.auth.errNetwork)
      else setError(t.auth.errGeneric)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <h1><LogIn size={26} /> {t.auth.loginTitle}</h1>
        {error && <div className="error-box" role="alert">{error}</div>}

        <label className="field">
          <span>{t.auth.email}</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label className="field">
          <span>{t.auth.password}</span>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </label>

        <button className="btn btn-primary full" disabled={busy}>
          {busy ? t.auth.wait : t.auth.loginBtn}
        </button>
        <p className="auth-alt">{t.auth.noAccount} <Link to="/register">{t.nav.register}</Link></p>
      </form>
    </div>
  )
}