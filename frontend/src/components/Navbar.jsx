import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { HeartPulse, Languages, Menu, X } from 'lucide-react'
import { useLang } from '../i18n/LanguageContext'
import { useAuth } from '../auth/AuthContext'

export default function Navbar() {
  const { t, lang, toggleLang } = useLang()
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const cls = ({ isActive }) => 'link' + (isActive ? ' active' : '')

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand" onClick={close}>
          <HeartPulse size={28} />
          HelaCare
        </Link>

        <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X size={28} /> : <Menu size={28} />}
        </button>

        <nav className={'nav-links' + (open ? ' open' : '')}>
          <NavLink to="/" end className={cls} onClick={close}>{t.nav.home}</NavLink>
          <NavLink to="/hospitals" className={cls} onClick={close}>{t.nav.hospitals}</NavLink>
          <NavLink to="/doctors" className={cls} onClick={close}>{t.nav.doctors}</NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" className={cls} onClick={close}>{t.nav.dashboard}</NavLink>
              <NavLink to="/account" className={cls} onClick={close}>{lang === 'am' ? 'መለያ' : 'Account'}</NavLink>
              {user.role === 'DOCTOR' && <NavLink to="/schedule" className={cls} onClick={close}>{t.sch.link}</NavLink>}
              {user.role === 'ADMIN' && <NavLink to="/admin" className={cls} onClick={close}>Admin</NavLink>}
              <button className="btn btn-outline" onClick={() => { logout(); close() }}>{t.nav.logout}</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={cls} onClick={close}>{t.nav.login}</NavLink>
              <Link to="/register" className="btn btn-primary" onClick={close}>{t.nav.register}</Link>
            </>
          )}
          <button className="lang-btn" onClick={toggleLang}>
            <Languages size={18} /> {t.lang.switchTo}
          </button>
        </nav>
      </div>
    </header>
  )
}