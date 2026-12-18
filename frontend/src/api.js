// Small helper for talking to the Django API.
//
// Django protects every POST/DELETE with a CSRF token. Django puts the token
// in a cookie called "csrftoken" (when we call /api/auth/me/), and we send it
// back in the X-CSRFToken header.

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return match ? decodeURIComponent(match[1]) : ''
}

export class ApiError extends Error {
  constructor(status, data) {
    const fields = normalizeErrors(data)
    const first = Object.values(fields)[0]?.[0]
    const message =
      first ||
      (status === 403
        ? 'The server refused this request (error 403). Try reloading the page.'
        : `Something went wrong (error ${status}).`)
    super(message)
    this.status = status
    // e.g. { link_code: ['This secret code is already taken.'] }
    // Always has at least one message so forms can show something.
    this.fields = Object.keys(fields).length ? fields : { non_field_errors: [message] }
  }
}

// Django REST Framework sends {field: [messages]} or {detail: "message"};
// our auth views send {errors: {field: [messages]}}. Turn them all into one shape.
function normalizeErrors(data) {
  if (!data || typeof data !== 'object') return {}
  if (data.errors) return data.errors
  if (data.detail) return { non_field_errors: [data.detail] }
  const out = {}
  for (const [key, value] of Object.entries(data)) {
    out[key] = Array.isArray(value) ? value.map(String) : [String(value)]
  }
  return out
}

async function request(path, { method = 'GET', json, formData } = {}) {
  const headers = {}
  let body
  if (method !== 'GET') headers['X-CSRFToken'] = getCookie('csrftoken')
  if (json !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(json)
  } else if (formData) {
    body = formData
  }

  let res
  try {
    res = await fetch(`/api${path}`, { method, headers, body, credentials: 'same-origin' })
  } catch {
    throw new ApiError(0, { detail: 'Cannot reach the server. Is Django running?' })
  }

  let data = null
  if (res.status !== 204) {
    try {
      data = await res.json()
    } catch {
      data = null
    }
  }
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

export const api = {
  // auth
  me: () => request('/auth/me/'),
  login: (username, password) => request('/auth/login/', { method: 'POST', json: { username, password } }),
  signup: (data) => request('/auth/signup/', { method: 'POST', json: data }),
  logout: () => request('/auth/logout/', { method: 'POST', json: {} }),

  // snippets
  languages: () => request('/languages/'),
  listSnips: ({ search = '', limit } = {}) => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (limit) params.set('limit', String(limit))
    const qs = params.toString()
    return request(`/snips/${qs ? `?${qs}` : ''}`)
  },
  getSnip: (code) => request(`/snips/${encodeURIComponent(code)}/`),
  createSnip: (data) => request('/snips/', { method: 'POST', json: data }),
  deleteSnip: (code) => request(`/snips/${encodeURIComponent(code)}/`, { method: 'DELETE' }),

  // uploads
  listUploads: () => request('/uploads/'),
  upload: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return request('/uploads/', { method: 'POST', formData })
  },
}
