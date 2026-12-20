import { Navigate } from 'react-router-dom'
import { useLang } from '../i18n/LanguageContext'
import { useAuth } from '../auth/AuthContext'

export default function Dashboard() {
  const { t } = useLang()
  const { user, logout } = useAuth()

  if (!user) return <Navigate to="/login" replace />

  return (
    <div className="center-page">
      <div>
        <h1>{t.dash.welcome}, {user.fullName}</h1>
        <p>{t.dash.role}: {t.roles[user.role]}</p>
        <p style={{ marginTop: 12 }}>{t.dash.soon}</p>
        <button className="btn btn-outline" style={{ marginTop: 20 }} onClick={logout}>
          {t.nav.logout}
        </button>
      </div>
    </div>
  )
}