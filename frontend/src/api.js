const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = 'Bearer ' + token

  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    const err = new Error('network')
    err.status = 0
    throw err
  }
  if (!res.ok) {
    const err = new Error('http')
    err.status = res.status
    throw err
  }
  if (res.status === 204) return null
  return res.json()
}