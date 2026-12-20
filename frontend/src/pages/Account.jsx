import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { api } from '../api'
import { useLang } from '../i18n/LanguageContext'
import { useAuth } from '../auth/AuthContext'

const text = {
  en: {
    title: 'My account', current: 'Current password', next: 'New password (min 8)',
    again: 'Repeat new password', save: 'Change password', ok: 'Password changed.',
    wrong: 'The current password is wrong.', same: 'The new password must be different.',
    mismatch: 'The new passwords do not match.',
  },
  am: {
    title: 'መለያዬ', current: 'አሁን ያለው የይለፍ ቃል', next: 'አዲስ የይለፍ ቃል (ቢያንስ 8)',
    again: 'አዲሱን የይለፍ ቃል ይድገሙ', save: 'የይለፍ ቃል ቀይር', ok: 'የይለፍ ቃሉ ተቀይሯል።',
    wrong: 'አሁን ያለው የይለፍ ቃል ትክክል አይደለም።', same: 'አዲሱ የይለፍ ቃል የተለየ መሆን አለበት።',
    mismatch: 'አዲሶቹ የይለፍ ቃሎች አይመሳሰሉም።',
  },
}

export default function Account() {
  const { t, lang } = useLang()
  const { user, logout } = useAuth()
  const a = text[lang]
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [msg, setMsg] = useState(null)

  if (!user) return <Navigate to="/login" replace />

  const submit = async (e) => {
    e.preventDefault()
    setMsg(null)
    if (next !== again) { setMsg({ ok: false, text: a.mismatch }); return }
    try {
      await api('/api/account/password', {
        method: 'PATCH', token: user.token,
        body: { currentPassword: cur, newPassword: next },
      })
      setCur(''); setNext(''); setAgain('')
      setMsg({ ok: true, text: a.ok })
    } catch (err) {
      if (err.status === 401) logout()
      else if (err.status === 403) setMsg({ ok: false, text: a.wrong })
      else if (err.status === 400) setMsg({ ok: false, text: a.same })
      else setMsg({ ok: false, text: t.auth.errGeneric })
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <h1><KeyRound size={26} /> {a.title}</h1>
        {msg && <div className={msg.ok ? 'ok-box' : 'error-box'}>{msg.text}</div>}
        <label className="field"><span>{a.current}</span>
          <input type="password" required value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" />
        </label>
        <label className="field"><span>{a.next}</span>
          <input type="password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
        </label>
        <label className="field"><span>{a.again}</span>
          <input type="password" required minLength={8} value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" />
        </label>
        <button className="btn btn-primary full">{a.save}</button>
      </form>
    </div>
  )
}