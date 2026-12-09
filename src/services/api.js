const DEFAULT_TIMEOUT_MS = 10000

function getScriptUrl() {
  return (import.meta.env.VITE_GOOGLE_SCRIPT_URL || '').trim()
}

export function isApiConfigured() {
  const url = getScriptUrl()
  return Boolean(url && /^https:\/\/script\.google\.com\/macros\/s\//.test(url))
}

async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(url, {
      ...options,
      redirect: 'follow',
      signal: controller.signal
    })

    if (!response.ok) {
      return {
        ok: false,
        data: null,
        error: `Server mengembalikan status ${response.status}`,
        code: `HTTP_${response.status}`,
        offline: false
      }
    }

    const text = await response.text()
    try {
      const json = JSON.parse(text)
      return {
        ok: Boolean(json.ok),
        data: json.data ?? null,
        error: json.ok ? '' : json.message || 'Permintaan gagal diproses.',
        code: json.code || (json.ok ? 'OK' : 'ERROR'),
        offline: false
      }
    } catch {
      return {
        ok: false,
        data: null,
        error: 'Format respons server tidak valid.',
        code: 'INVALID_JSON',
        offline: false
      }
    }
  } catch (err) {
    const isAbort = err?.name === 'AbortError'
    return {
      ok: false,
      data: null,
      error: isAbort
        ? 'Koneksi timeout. Silakan coba beberapa saat lagi.'
        : 'Tidak dapat terhubung ke server undangan.',
      code: isAbort ? 'TIMEOUT' : 'NETWORK_ERROR',
      offline: true
    }
  } finally {
    clearTimeout(timer)
  }
}

async function getAction(action, params = {}) {
  if (!isApiConfigured()) {
    return {
      ok: false,
      data: null,
      error: 'Endpoint Google Apps Script belum dikonfigurasi.',
      code: 'NOT_CONFIGURED',
      offline: true
    }
  }

  const url = new URL(getScriptUrl())
  url.searchParams.set('action', action)
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      url.searchParams.set(key, String(val))
    }
  })

  return fetchWithTimeout(url.toString(), { method: 'GET' })
}

async function postAction(action, payload = {}) {
  if (!isApiConfigured()) {
    return {
      ok: false,
      data: null,
      error: 'Endpoint Google Apps Script belum dikonfigurasi.',
      code: 'NOT_CONFIGURED',
      offline: true
    }
  }

  // IMPORTANT: Google Apps Script rejects CORS preflight OPTIONS requests.
  // Sending text/plain;charset=utf-8 keeps it a CORS simple request while
  // Code.gs parses e.postData.contents via JSON.parse().
  return fetchWithTimeout(getScriptUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: JSON.stringify({
      action,
      ...payload
    })
  })
}

export const weddingApi = {
  getGuest(token) {
    return getAction('getGuest', { token })
  },
  checkRSVP(inviteTo) {
    return getAction('checkRSVP', { to: inviteTo })
  },
  getWishes({ limit = 20, offset = 0 } = {}) {
    return getAction('getWishes', { limit, offset })
  },
  getConfig() {
    return getAction('getConfig')
  },
  submitRSVP(payload) {
    return postAction('submitRSVP', payload)
  },
  submitWish(payload) {
    return postAction('submitWish', payload)
  },
  recordVisit(payload) {
    return postAction('recordVisit', payload)
  },
  adminLogin(password) {
    return postAction('adminLogin', { password })
  },
  adminLogout(adminToken) {
    return postAction('adminLogout', { admin_token: adminToken })
  },
  adminChangePassword(adminToken, currentPassword, newPassword) {
    return postAction('adminChangePassword', {
      admin_token: adminToken,
      current_password: currentPassword,
      new_password: newPassword
    })
  },
  adminGetDashboard(adminToken) {
    return postAction('adminGetDashboard', { admin_token: adminToken })
  },
  adminSaveConfig(adminToken, config) {
    return postAction('adminSaveConfig', { admin_token: adminToken, config })
  },
  adminResetConfig(adminToken) {
    return postAction('adminResetConfig', { admin_token: adminToken })
  },
  adminAddGuest(adminToken, payload) {
    return postAction('adminAddGuest', { admin_token: adminToken, ...payload })
  },
  adminDeleteGuest(adminToken, guestId) {
    return postAction('adminDeleteGuest', { admin_token: adminToken, guest_id: guestId })
  },
  adminUpdateWishStatus(adminToken, wishId, status) {
    return postAction('adminUpdateWishStatus', {
      admin_token: adminToken,
      wish_id: wishId,
      status
    })
  }
}
