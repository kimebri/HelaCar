import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api } from '../api'
import { useLang } from '../i18n/LanguageContext'
import { useAuth } from '../auth/AuthContext'

function Form({ title, onSubmit, children, t }) {
  const [msg, setMsg] = useState(null)
  const submit = async (e) => {
    e.preventDefault()
    setMsg(null)
    try {
      await onSubmit()
      setMsg({ ok: true, text: t.adm.ok })
    } catch (err) {
      setMsg({ ok: false, text: err.status === 409 ? t.adm.conflict : err.status === 400 ? t.adm.bad : t.auth.errGeneric })
    }
  }
  return (
    <form className="auth-card wide admin-card" onSubmit={submit}>
      <h2>{title}</h2>
      {msg && <div className={msg.ok ? 'ok-box' : 'error-box'}>{msg.text}</div>}
      {children}
      <button className="btn btn-primary full">{t.adm.save}</button>
    </form>
  )
}

function Input({ label, value, onChange, type = 'text', required = true }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

export default function Admin() {
  const { t, lang } = useLang()
  const { user } = useAuth()
  const token = user ? user.token : null
  const [hospitals, setHospitals] = useState([])
  const [departments, setDepartments] = useState([])

  const [h, setH] = useState({ nameEn: '', nameAm: '', city: '', address: '', phone: '' })
  const [d, setD] = useState({ hospitalId: '', nameEn: '', nameAm: '' })
  const [doc, setDoc] = useState({ fullName: '', email: '', password: '', phone: '', hospitalId: '', departmentId: '', specialtyEn: '', specialtyAm: '', feeEtb: '' })
  const [rc, setRc] = useState({ fullName: '', email: '', password: '', phone: '', hospitalId: '' })

  const reload = useCallback(async () => {
    if (!token) return
    try {
      setHospitals(await api('/api/public/hospitals'))
      setDepartments(await api('/api/admin/departments', { token }))
    } catch {
      // lists stay empty
    }
  }, [token])

  useEffect(() => { reload() }, [reload])

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'ADMIN') return <div className="center-page"><div><p>{t.adm.forbidden}</p></div></div>

  const hName = (x) => (lang === 'am' ? x.nameAm : x.nameEn)
  const deptOptions = departments.filter((x) => String(x.hospitalId) === doc.hospitalId)

  const hospitalSelect = (value, onChange) => (
    <label className="field">
      <span>{t.adm.hospitalSel}</span>
      <select required value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{t.adm.choose}</option>
        {hospitals.map((x) => <option key={x.id} value={x.id}>{hName(x)}</option>)}
      </select>
    </label>
  )

  return (
    <div className="container page">
      <h1 className="page-title">{t.adm.title}</h1>
      <div className="admin-grid">

        <Form t={t} title={t.adm.hospital} onSubmit={async () => {
          await api('/api/admin/hospitals', { method: 'POST', token, body: { ...h, address: h.address || null, phone: h.phone || null } })
          setH({ nameEn: '', nameAm: '', city: '', address: '', phone: '' }); reload()
        }}>
          <Input label={t.adm.nameEn} value={h.nameEn} onChange={(v) => setH({ ...h, nameEn: v })} />
          <Input label={t.adm.nameAm} value={h.nameAm} onChange={(v) => setH({ ...h, nameAm: v })} />
          <Input label={t.adm.city} value={h.city} onChange={(v) => setH({ ...h, city: v })} />
          <Input label={t.adm.address} required={false} value={h.address} onChange={(v) => setH({ ...h, address: v })} />
          <Input label={t.adm.phone} required={false} value={h.phone} onChange={(v) => setH({ ...h, phone: v })} />
        </Form>

        <Form t={t} title={t.adm.department} onSubmit={async () => {
          await api('/api/admin/departments', { method: 'POST', token, body: { ...d, hospitalId: Number(d.hospitalId) } })
          setD({ ...d, nameEn: '', nameAm: '' }); reload()
        }}>
          {hospitalSelect(d.hospitalId, (v) => setD({ ...d, hospitalId: v }))}
          <Input label={t.adm.nameEn} value={d.nameEn} onChange={(v) => setD({ ...d, nameEn: v })} />
          <Input label={t.adm.nameAm} value={d.nameAm} onChange={(v) => setD({ ...d, nameAm: v })} />
        </Form>

        <Form t={t} title={t.adm.doctor} onSubmit={async () => {
          await api('/api/admin/doctors', { method: 'POST', token, body: {
            fullName: doc.fullName, email: doc.email, password: doc.password, phone: doc.phone || null,
            hospitalId: Number(doc.hospitalId), departmentId: Number(doc.departmentId),
            specialtyEn: doc.specialtyEn || null, specialtyAm: doc.specialtyAm || null, feeEtb: Number(doc.feeEtb),
          } })
          setDoc({ ...doc, fullName: '', email: '', password: '', phone: '', specialtyEn: '', specialtyAm: '', feeEtb: '' })
        }}>
          <Input label={t.adm.fullName} value={doc.fullName} onChange={(v) => setDoc({ ...doc, fullName: v })} />
          <Input label={t.adm.email} type="email" value={doc.email} onChange={(v) => setDoc({ ...doc, email: v })} />
          <Input label={t.adm.password} type="password" value={doc.password} onChange={(v) => setDoc({ ...doc, password: v })} />
          <Input label={t.adm.phone} required={false} value={doc.phone} onChange={(v) => setDoc({ ...doc, phone: v })} />
          {hospitalSelect(doc.hospitalId, (v) => setDoc({ ...doc, hospitalId: v, departmentId: '' }))}
          <label className="field">
            <span>{t.adm.departmentSel}</span>
            <select required value={doc.departmentId} onChange={(e) => setDoc({ ...doc, departmentId: e.target.value })}>
              <option value="">{t.adm.choose}</option>
              {deptOptions.map((x) => <option key={x.id} value={x.id}>{hName(x)}</option>)}
            </select>
          </label>
          <Input label={t.adm.specialtyEn} required={false} value={doc.specialtyEn} onChange={(v) => setDoc({ ...doc, specialtyEn: v })} />
          <Input label={t.adm.specialtyAm} required={false} value={doc.specialtyAm} onChange={(v) => setDoc({ ...doc, specialtyAm: v })} />
          <Input label={t.adm.fee} type="number" value={doc.feeEtb} onChange={(v) => setDoc({ ...doc, feeEtb: v })} />
        </Form>

        <Form t={t} title={t.adm.receptionist} onSubmit={async () => {
          await api('/api/admin/receptionists', { method: 'POST', token, body: {
            fullName: rc.fullName, email: rc.email, password: rc.password, phone: rc.phone || null, hospitalId: Number(rc.hospitalId),
          } })
          setRc({ ...rc, fullName: '', email: '', password: '', phone: '' })
        }}>
          <Input label={t.adm.fullName} value={rc.fullName} onChange={(v) => setRc({ ...rc, fullName: v })} />
          <Input label={t.adm.email} type="email" value={rc.email} onChange={(v) => setRc({ ...rc, email: v })} />
          <Input label={t.adm.password} type="password" value={rc.password} onChange={(v) => setRc({ ...rc, password: v })} />
          <Input label={t.adm.phone} required={false} value={rc.phone} onChange={(v) => setRc({ ...rc, phone: v })} />
          {hospitalSelect(rc.hospitalId, (v) => setRc({ ...rc, hospitalId: v }))}
        </Form>

      </div>
    </div>
  )
}