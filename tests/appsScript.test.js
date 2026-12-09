import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import crypto from 'node:crypto'
import { describe, it, expect, beforeEach } from 'vitest'

function createAppsScriptHarness() {
  const sheets = new Map()
  const cacheStore = new Map()
  const scriptProps = new Map()
  let uuidCounter = 1

  function makeSheet(name) {
    const rows = []
    const sheetObj = {
      getName: () => name,
      setFrozenRows: () => {},
      getLastRow: () => rows.length,
      appendRow: (arr) => {
        rows.push([...arr])
      },
      deleteRow: (rowIdx) => {
        rows.splice(rowIdx - 1, 1)
      },
      deleteRows: (startRow, count) => {
        rows.splice(startRow - 1, count)
      },
      getDataRange: () => ({
        getValues: () => rows.map((r) => [...r])
      }),
      getRange: (row, col, numRows = 1, numCols = 1) => ({
        getValues: () => {
          const out = []
          for (let r = 0; r < numRows; r++) {
            const target = rows[row - 1 + r] || []
            const slice = []
            for (let c = 0; c < numCols; c++) {
              slice.push(target[col - 1 + c] ?? '')
            }
            out.push(slice)
          }
          return out
        },
        setValue: (val) => {
          while (rows.length <= row - 1) rows.push([])
          rows[row - 1][col - 1] = val
        },
        setValues: (matrix) => {
          for (let r = 0; r < matrix.length; r++) {
            const targetIdx = row - 1 + r
            while (rows.length <= targetIdx) rows.push([])
            for (let c = 0; c < matrix[r].length; c++) {
              rows[targetIdx][col - 1 + c] = matrix[r][c]
            }
          }
          return sheetObj.getRange(row, col, numRows, numCols)
        },
        setFontWeight: function () {
          return this
        },
        setBackground: function () {
          return this
        },
        setFontColor: function () {
          return this
        }
      }),
      _rows: rows
    }
    return sheetObj
  }

  const sandbox = {
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (name) => sheets.get(name) || null,
        insertSheet: (name) => {
          const s = makeSheet(name)
          sheets.set(name, s)
          return s
        }
      })
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (scriptProps.has(k) ? scriptProps.get(k) : null),
        setProperties: (obj) => {
          Object.entries(obj).forEach(([k, v]) => scriptProps.set(k, String(v)))
        }
      })
    },
    LockService: {
      getScriptLock: () => ({
        waitLock: () => {},
        releaseLock: () => {}
      })
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => (cacheStore.has(k) ? cacheStore.get(k) : null),
        put: (k, v) => cacheStore.set(k, String(v)),
        remove: (k) => cacheStore.delete(k)
      })
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (txt) => ({
        _text: txt,
        setMimeType: () => ({ getContent: () => txt })
      })
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      computeDigest: (_alg, value) => {
        const buf = crypto.createHash('sha256').update(String(value)).digest()
        return Array.from(buf, (b) => (b > 127 ? b - 256 : b))
      },
      getUuid: () => `0000000${uuidCounter++}-ABCD-1234`,
      formatDate: () => '2027-08-10T12:00:00+07:00'
    },
    JSON,
    Date,
    Math,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    parseInt,
    isNaN,
    isFinite
  }

  const codePath = path.resolve(process.cwd(), 'backend/google-apps-script/Code.gs')
  const code = fs.readFileSync(codePath, 'utf8')
  vm.createContext(sandbox)
  vm.runInContext(code, sandbox)

  const parseRes = (output) => JSON.parse(output.getContent())
  const post = (payload) =>
    parseRes(sandbox.doPost({ postData: { contents: JSON.stringify(payload) } }))
  const get = (parameter) => parseRes(sandbox.doGet({ parameter }))

  return { sandbox, sheets, cacheStore, scriptProps, parseRes, post, get }
}

describe('Google Apps Script backend (Code.gs VM suite)', () => {
  let env

  beforeEach(() => {
    env = createAppsScriptHarness()
    env.sandbox.setupDatabase()
  })

  it('setupDatabase creates 5 sheets including Config and preserves existing rows', () => {
    const guestsSheet = env.sheets.get('Guests')
    const configSheet = env.sheets.get('Config')
    expect(guestsSheet._rows[0]).toEqual([
      'guest_id',
      'guest_name',
      'invitation_token',
      'max_guests',
      'created_at'
    ])
    expect(configSheet._rows[0]).toEqual(['key', 'value_json', 'updated_at'])

    guestsSheet.appendRow(['G-1', 'Bapak Wahyu', 'WAHYU2027', 2, '2027-08-01T09:00:00+07:00'])
    env.sandbox.setupDatabase()
    expect(guestsSheet._rows.length).toBe(2)
    expect(guestsSheet._rows[1][1]).toBe('Bapak Wahyu')
  })

  it('getGuest returns only matched guest without leaking entire Guests table', () => {
    const guestsSheet = env.sheets.get('Guests')
    guestsSheet.appendRow(['G-1', 'Bapak Wahyu', 'WAHYU2027', 3, '2027-08-01T09:00:00+07:00'])
    guestsSheet.appendRow(['G-2', 'Ibu Rahma', 'RAHMA2027', 2, '2027-08-01T09:00:00+07:00'])

    const res = env.get({ action: 'getGuest', token: 'WAHYU2027' })
    expect(res.ok).toBe(true)
    expect(res.data.guest.guest_name).toBe('Bapak Wahyu')
    expect(res.data.guest.max_guests).toBe(3)
    expect(JSON.stringify(res)).not.toContain('Ibu Rahma')
    expect(JSON.stringify(res)).not.toContain('RAHMA2027')

    const notFound = env.get({ action: 'getGuest', token: 'UNKNOWN' })
    expect(notFound.ok).toBe(false)
    expect(notFound.code).toBe('GUEST_NOT_FOUND')
  })

  it('submitRSVP enforces max 1 submission per link (token & ?to=) and enforces max_guests', () => {
    const guestsSheet = env.sheets.get('Guests')
    guestsSheet.appendRow(['G-10', 'Bapak Wahyu', 'TOKEN_WAHYU', 2, '2027-08-01T09:00:00+07:00'])

    const over = env.post({
      action: 'submitRSVP',
      token: 'TOKEN_WAHYU',
      guest_name: 'Bapak Wahyu',
      attendance_status: 'ATTENDING',
      guest_count: 4
    })
    expect(over.ok).toBe(false)
    expect(over.code).toBe('MAX_GUESTS_EXCEEDED')

    env.cacheStore.clear()

    // First submission succeeds
    const first = env.post({
      action: 'submitRSVP',
      token: 'TOKEN_WAHYU',
      guest_name: 'Bapak Wahyu',
      attendance_status: 'ATTENDING',
      guest_count: 2
    })
    expect(first.ok).toBe(true)
    expect(env.sheets.get('RSVP')._rows.length).toBe(2)

    env.cacheStore.clear()

    // Second submission with same token is rejected with ALREADY_SUBMITTED
    const second = env.post({
      action: 'submitRSVP',
      token: 'TOKEN_WAHYU',
      guest_name: 'Bapak Wahyu',
      attendance_status: 'NOT_ATTENDING',
      guest_count: 0
    })
    expect(second.ok).toBe(false)
    expect(second.code).toBe('ALREADY_SUBMITTED')
    expect(env.sheets.get('RSVP')._rows.length).toBe(2)
    expect(env.sheets.get('RSVP')._rows[1][3]).toBe('ATTENDING')

    // ?to= named link: checkRSVP initially false, then true after 1st submit, 2nd submit blocked
    const beforeNamed = env.get({ action: 'checkRSVP', to: 'Bapak Ahmad' })
    expect(beforeNamed.ok).toBe(true)
    expect(beforeNamed.data.submitted).toBe(false)

    const namedFirst = env.post({
      action: 'submitRSVP',
      invite_to: 'Bapak Ahmad',
      guest_name: 'Bapak Ahmad',
      attendance_status: 'ATTENDING',
      guest_count: 2
    })
    expect(namedFirst.ok).toBe(true)
    expect(env.sheets.get('RSVP')._rows.length).toBe(3)

    const afterNamed = env.get({ action: 'checkRSVP', to: 'Bapak Ahmad' })
    expect(afterNamed.ok).toBe(true)
    expect(afterNamed.data.submitted).toBe(true)
    expect(afterNamed.data.rsvp.guest_name).toBe('Bapak Ahmad')

    env.cacheStore.clear()

    const namedSecond = env.post({
      action: 'submitRSVP',
      invite_to: 'Bapak Ahmad',
      guest_name: 'Bapak Ahmad & Ibu',
      attendance_status: 'NOT_ATTENDING',
      guest_count: 0
    })
    expect(namedSecond.ok).toBe(false)
    expect(namedSecond.code).toBe('ALREADY_SUBMITTED')
    expect(env.sheets.get('RSVP')._rows.length).toBe(3)
  })

  it('getWishes filters strictly to APPROVED rows and submitWish escapes formula injection', () => {
    const wishesSheet = env.sheets.get('Wishes')
    wishesSheet.appendRow(['W-1', 'G-1', 'Sari', 'Selamat berbahagia!', 'APPROVED', '2027-08-01T10:00:00+07:00'])
    wishesSheet.appendRow(['W-2', 'G-2', 'Spammer', 'Hidden pending wish', 'PENDING', '2027-08-02T10:00:00+07:00'])

    const list = env.get({ action: 'getWishes' })
    expect(list.ok).toBe(true)
    expect(list.data.wishes).toHaveLength(1)
    expect(list.data.wishes[0].guest_name).toBe('Sari')

    const postWish = env.post({
      action: 'submitWish',
      guest_name: '<b>Andi</b>',
      message: '=CMD("evil") Semoga langgeng'
    })
    expect(postWish.ok).toBe(true)
    expect(postWish.data.wish.guest_name).toBe('Andi')
    expect(postWish.data.wish.message.startsWith("'=CMD")).toBe(true)
    expect(postWish.data.wish.status).toBe('PENDING')

    const bot = env.post({
      action: 'submitWish',
      guest_name: 'Bot',
      message: 'Spam link',
      website: 'https://spam.example'
    })
    expect(bot.ok).toBe(false)
    expect(bot.code).toBe('SPAM_DETECTED')
  })

  it('recordVisit logs visit and deduplicates within short window', () => {
    const v1 = env.post({
      action: 'recordVisit',
      guest_label: 'Bapak Wahyu'
    })
    expect(v1.ok).toBe(true)
    expect(env.sheets.get('Visitors')._rows.length).toBe(2)

    const v2 = env.post({
      action: 'recordVisit',
      guest_label: 'Bapak Wahyu'
    })
    expect(v2.ok).toBe(true)
    expect(v2.data.deduplicated).toBe(true)
    expect(env.sheets.get('Visitors')._rows.length).toBe(2)
  })

  it('protects admin endpoints, supports password change, brute-force lockout, config CRUD, guest CRUD, and wish moderation', () => {
    // Unauthorized dashboard blocked
    const unauth = env.post({ action: 'adminGetDashboard', admin_token: 'FAKE' })
    expect(unauth.ok).toBe(false)
    expect(unauth.code).toBe('UNAUTHORIZED')

    // Login with default password
    const login = env.post({ action: 'adminLogin', password: 'wedding2027' })
    expect(login.ok).toBe(true)
    expect(login.data.is_default_password).toBe(true)
    const token = login.data.admin_token

    // Change password
    const changePw = env.post({
      action: 'adminChangePassword',
      admin_token: token,
      current_password: 'wedding2027',
      new_password: 'superSecret2027'
    })
    expect(changePw.ok).toBe(true)

    // Old default password now fails; new password works
    expect(env.post({ action: 'adminLogin', password: 'wedding2027' }).ok).toBe(false)
    const loginNew = env.post({ action: 'adminLogin', password: 'superSecret2027' })
    expect(loginNew.ok).toBe(true)
    expect(loginNew.data.is_default_password).toBe(false)
    const freshToken = loginNew.data.admin_token

    // Save config and verify public getConfig reflects it
    const saved = env.post({
      action: 'adminSaveConfig',
      admin_token: freshToken,
      config: {
        couple: { displayTitle: 'Raka & Nadia', monogram: 'R&N' }
      }
    })
    expect(saved.ok).toBe(true)
    const publicCfg = env.get({ action: 'getConfig' })
    expect(publicCfg.ok).toBe(true)
    expect(publicCfg.data.config.couple.displayTitle).toBe('Raka & Nadia')

    // Add & delete guest
    const addedGuest = env.post({
      action: 'adminAddGuest',
      admin_token: freshToken,
      guest_name: 'Ibu Dewi',
      max_guests: 3
    })
    expect(addedGuest.ok).toBe(true)
    expect(addedGuest.data.guest.invitation_token).toBeTruthy()
    expect(env.sheets.get('Guests')._rows.length).toBe(2)

    const delGuest = env.post({
      action: 'adminDeleteGuest',
      admin_token: freshToken,
      guest_id: addedGuest.data.guest.guest_id
    })
    expect(delGuest.ok).toBe(true)
    expect(env.sheets.get('Guests')._rows.length).toBe(1)

    // Wish moderation updates public getWishes
    env.sheets
      .get('Wishes')
      .appendRow(['W-99', 'PUBLIC', 'Tamu VIP', 'Selamat menempuh hidup baru', 'PENDING', '2027-08-05T10:00:00+07:00'])
    const mod = env.post({
      action: 'adminUpdateWishStatus',
      admin_token: freshToken,
      wish_id: 'W-99',
      status: 'APPROVED'
    })
    expect(mod.ok).toBe(true)
    const wishesAfter = env.get({ action: 'getWishes' })
    expect(wishesAfter.data.wishes.some((w) => w.wish_id === 'W-99')).toBe(true)

    // Reset config clears overrides
    const resetRes = env.post({ action: 'adminResetConfig', admin_token: freshToken })
    expect(resetRes.ok).toBe(true)
    expect(env.get({ action: 'getConfig' }).data.config).toEqual({})

    // Brute-force lockout after 5 wrong attempts
    for (let i = 0; i < 5; i++) {
      env.post({ action: 'adminLogin', password: 'wrong' })
    }
    const locked = env.post({ action: 'adminLogin', password: 'superSecret2027' })
    expect(locked.ok).toBe(false)
    expect(locked.code).toBe('ADMIN_LOCKED')
  })
})
