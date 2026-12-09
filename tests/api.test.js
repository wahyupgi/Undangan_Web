import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

describe('weddingApi service (Apps Script CORS, redirect & timeout)', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('VITE_GOOGLE_SCRIPT_URL', 'https://script.google.com/macros/s/TEST_DEPLOY_ID/exec')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('sends POST with text/plain;charset=utf-8 and redirect: follow for Apps Script CORS', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({ ok: true, data: { rsvp: { rsvp_id: 'R1' } }, code: 'OK' })
    })
    vi.stubGlobal('fetch', fetchMock)

    const { weddingApi } = await import('@/services/api')
    const res = await weddingApi.submitRSVP({
      token: 'VIP01',
      guest_name: 'Bapak Wahyu',
      attendance_status: 'ATTENDING',
      guest_count: 2
    })

    expect(res.ok).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe('https://script.google.com/macros/s/TEST_DEPLOY_ID/exec')
    expect(options.method).toBe('POST')
    expect(options.redirect).toBe('follow')
    expect(options.headers['Content-Type']).toBe('text/plain;charset=utf-8')
    expect(JSON.parse(options.body)).toMatchObject({
      action: 'submitRSVP',
      token: 'VIP01'
    })
  })

  it('calls GET getGuest and getWishes with expected query parameters', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({ ok: true, data: { wishes: [] }, code: 'OK' })
    })
    vi.stubGlobal('fetch', fetchMock)

    const { weddingApi } = await import('@/services/api')
    await weddingApi.getGuest('TOKEN_ABC')
    await weddingApi.getWishes({ limit: 15, offset: 5 })

    expect(fetchMock.mock.calls[0][0]).toContain('action=getGuest')
    expect(fetchMock.mock.calls[0][0]).toContain('token=TOKEN_ABC')
    expect(fetchMock.mock.calls[1][0]).toContain('action=getWishes')
    expect(fetchMock.mock.calls[1][0]).toContain('limit=15')
    expect(fetchMock.mock.calls[1][0]).toContain('offset=5')
  })

  it('handles AbortError timeout gracefully without crashing', async () => {
    const abortErr = new Error('Aborted')
    abortErr.name = 'AbortError'
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortErr))

    const { weddingApi } = await import('@/services/api')
    const res = await weddingApi.getWishes()

    expect(res.ok).toBe(false)
    expect(res.code).toBe('TIMEOUT')
    expect(res.offline).toBe(true)
  })

  it('returns NOT_CONFIGURED cleanly when VITE_GOOGLE_SCRIPT_URL is empty', async () => {
    vi.stubEnv('VITE_GOOGLE_SCRIPT_URL', '')
    const { weddingApi, isApiConfigured } = await import('@/services/api')

    expect(isApiConfigured()).toBe(false)
    const res = await weddingApi.getGuest('ABC')
    expect(res.ok).toBe(false)
    expect(res.code).toBe('NOT_CONFIGURED')
  })
})
