/* exported setupDatabase, doGet, doPost */
/**
 * ============================================================================
 * PREMIUM CINEMATIC WEDDING INVITATION — GOOGLE APPS SCRIPT BACKEND
 * ============================================================================
 * Sheets:
 *  - Guests   : guest_id, guest_name, invitation_token, max_guests, created_at
 *  - RSVP     : rsvp_id, guest_id, guest_name, attendance_status, guest_count, created_at, updated_at
 *  - Wishes   : wish_id, guest_id, guest_name, message, status, created_at
 *  - Visitors : visitor_id, guest_id, visited_at
 *  - Config   : key, value_json, updated_at
 *
 * Deployment:
 *  1. Jalankan fungsi setupDatabase() satu kali dari editor Apps Script.
 *  2. Deploy -> New deployment -> Web app:
 *     - Execute as: Me
 *     - Who has access: Anyone
 *  3. Salin Web App URL ke .env sebagai VITE_GOOGLE_SCRIPT_URL.
 * ============================================================================
 */

var CONFIG = {
  TIMEZONE: 'Asia/Jakarta',
  // Ubah menjadi 'APPROVED' jika ingin ucapan langsung tampil tanpa moderasi manual
  DEFAULT_WISH_STATUS: 'PENDING',
  ALLOW_PUBLIC_RSVP: true,
  MAX_PUBLIC_GUESTS: 2,
  CACHE_TTL_GUEST_SEC: 120,
  CACHE_TTL_WISHES_SEC: 60,
  CACHE_TTL_CONFIG_SEC: 60,
  RATE_LIMIT_WINDOW_SEC: 30,
  VISIT_DEDUP_WINDOW_SEC: 300,
  // Password awal admin (disarankan segera diganti lewat tab Keamanan di #admin)
  DEFAULT_ADMIN_PASSWORD: 'wedding2027',
  ADMIN_SESSION_TTL_SEC: 14400, // 4 jam
  ADMIN_MAX_FAILURES: 5,
  ADMIN_LOCKOUT_SEC: 300
};

var EDITABLE_CONFIG_KEYS = [
  'couple',
  'wedding',
  'events',
  'loveStory',
  'gallery',
  'media',
  'gifts',
  'features'
];

var SHEETS = {
  GUESTS: {
    name: 'Guests',
    headers: ['guest_id', 'guest_name', 'invitation_token', 'max_guests', 'created_at']
  },
  RSVP: {
    name: 'RSVP',
    headers: [
      'rsvp_id',
      'guest_id',
      'guest_name',
      'attendance_status',
      'guest_count',
      'created_at',
      'updated_at'
    ]
  },
  WISHES: {
    name: 'Wishes',
    headers: ['wish_id', 'guest_id', 'guest_name', 'message', 'status', 'created_at']
  },
  VISITORS: {
    name: 'Visitors',
    headers: ['visitor_id', 'guest_id', 'visited_at']
  },
  CONFIG: {
    name: 'Config',
    headers: ['key', 'value_json', 'updated_at']
  }
};

/**
 * Membuat seluruh sheet & header secara otomatis tanpa menghapus data yang ada.
 */
function setupDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var keys = Object.keys(SHEETS);

  for (var i = 0; i < keys.length; i++) {
    var spec = SHEETS[keys[i]];
    var sheet = ss.getSheetByName(spec.name);
    if (!sheet) {
      sheet = ss.insertSheet(spec.name);
    }

    var firstRowRange = sheet.getRange(1, 1, 1, spec.headers.length);
    var existingHeaders = firstRowRange.getValues()[0];
    var isHeaderEmpty = existingHeaders.every(function (cell) {
      return String(cell || '').trim() === '';
    });

    if (isHeaderEmpty) {
      firstRowRange.setValues([spec.headers]);
      firstRowRange
        .setFontWeight('bold')
        .setBackground('#2B211A')
        .setFontColor('#FAF6F0');
      sheet.setFrozenRows(1);
    }
  }

  return jsonResponse(true, { initialized: true }, 'Database sheets verified.', 'OK');
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = String(params.action || '').trim();

    if (action === 'getGuest') {
      return getGuest(params.token);
    }
    if (action === 'checkRSVP') {
      return checkRSVP(params.to);
    }
    if (action === 'getWishes') {
      return getWishes(params);
    }
    if (action === 'getConfig') {
      return getConfig();
    }
    if (action === 'health') {
      return jsonResponse(true, { status: 'healthy', timezone: CONFIG.TIMEZONE }, 'OK', 'OK');
    }

    return jsonResponse(false, null, 'Unknown GET action.', 'UNKNOWN_ACTION');
  } catch (_err) {
    return jsonResponse(false, null, 'Internal server error.', 'SERVER_ERROR');
  }
}

function doPost(e) {
  try {
    var payload = parsePostBody(e);
    if (!payload) {
      return jsonResponse(false, null, 'Invalid JSON body.', 'INVALID_PAYLOAD');
    }

    var action = String(payload.action || '').trim();

    // Public endpoints
    if (action === 'submitRSVP') {
      return submitRSVP(payload);
    }
    if (action === 'submitWish') {
      return submitWish(payload);
    }
    if (action === 'recordVisit') {
      return recordVisit(payload);
    }

    // Admin auth endpoints
    if (action === 'adminLogin') {
      return adminLogin(payload);
    }
    if (action === 'adminLogout') {
      return adminLogout(payload);
    }

    // Protected Admin endpoints
    if (action === 'adminChangePassword') {
      return withAdminAuth(payload, adminChangePassword);
    }
    if (action === 'adminGetDashboard') {
      return withAdminAuth(payload, adminGetDashboard);
    }
    if (action === 'adminSaveConfig') {
      return withAdminAuth(payload, adminSaveConfig);
    }
    if (action === 'adminResetConfig') {
      return withAdminAuth(payload, adminResetConfig);
    }
    if (action === 'adminAddGuest') {
      return withAdminAuth(payload, adminAddGuest);
    }
    if (action === 'adminDeleteGuest') {
      return withAdminAuth(payload, adminDeleteGuest);
    }
    if (action === 'adminUpdateWishStatus') {
      return withAdminAuth(payload, adminUpdateWishStatus);
    }

    return jsonResponse(false, null, 'Unknown POST action.', 'UNKNOWN_ACTION');
  } catch (_err) {
    return jsonResponse(false, null, 'Internal server error.', 'SERVER_ERROR');
  }
}

/* ============================================================================
 * PUBLIC ENDPOINTS
 * ========================================================================== */

/**
 * Mengambil konfigurasi override publik dari sheet Config (tanpa data privat).
 */
function getConfig() {
  var cache = CacheService.getScriptCache();
  var cacheKey = 'public_config_json';
  var cached = cache.get(cacheKey);
  if (cached) {
    return jsonResponse(true, { config: JSON.parse(cached) }, 'Config loaded from cache.', 'OK');
  }

  var configObj = readConfigObject();
  cache.put(cacheKey, JSON.stringify(configObj), CONFIG.CACHE_TTL_CONFIG_SEC);
  return jsonResponse(true, { config: configObj }, 'Config loaded.', 'OK');
}

/**
 * Mengambil data tamu terverifikasi berdasarkan invitation_token saja.
 * Tidak pernah mengekspos seluruh daftar tamu atau seluruh RSVP.
 */
function getGuest(rawToken) {
  var token = sanitizeToken(rawToken);
  if (!token) {
    return jsonResponse(false, null, 'Token undangan tidak valid.', 'INVALID_TOKEN');
  }

  var cache = CacheService.getScriptCache();
  var cacheKey = 'guest_' + token;
  var cached = cache.get(cacheKey);
  if (cached) {
    return jsonResponse(true, JSON.parse(cached), 'Guest loaded from cache.', 'OK');
  }

  var guest = findGuestByToken(token);
  if (!guest) {
    return jsonResponse(false, null, 'Token undangan tidak ditemukan.', 'GUEST_NOT_FOUND');
  }

  var existingRsvp = findRsvpByGuestId(guest.guest_id);
  var result = {
    guest: {
      guest_id: guest.guest_id,
      guest_name: guest.guest_name,
      max_guests: guest.max_guests
    },
    rsvp: existingRsvp
      ? {
          rsvp_id: existingRsvp.rsvp_id,
          attendance_status: existingRsvp.attendance_status,
          guest_count: existingRsvp.guest_count,
          updated_at: existingRsvp.updated_at
        }
      : null
  };

  cache.put(cacheKey, JSON.stringify(result), CONFIG.CACHE_TTL_GUEST_SEC);
  return jsonResponse(true, result, 'Guest found.', 'OK');
}

/**
 * Mengambil daftar ucapan yang berstatus APPROVED saja (terbaru terlebih dahulu).
 */
function getWishes(params) {
  var limit = clampInt((params && params.limit) || 20, 1, 50);
  var offset = clampInt((params && params.offset) || 0, 0, 500);

  var cache = CacheService.getScriptCache();
  var cacheKey = 'wishes_approved_all';
  var cached = cache.get(cacheKey);
  var allApproved;

  if (cached) {
    allApproved = JSON.parse(cached);
  } else {
    var sheet = getSheetOrCreate(SHEETS.WISHES);
    var values = sheet.getDataRange().getValues();
    allApproved = [];

    for (var i = values.length - 1; i >= 1; i--) {
      var row = values[i];
      var status = String(row[4] || '').trim().toUpperCase();
      if (status === 'APPROVED') {
        allApproved.push({
          wish_id: String(row[0] || ''),
          guest_name: String(row[2] || ''),
          message: String(row[3] || ''),
          status: 'APPROVED',
          created_at: String(row[5] || '')
        });
      }
    }

    cache.put(cacheKey, JSON.stringify(allApproved), CONFIG.CACHE_TTL_WISHES_SEC);
  }

  var sliced = allApproved.slice(offset, offset + limit);
  return jsonResponse(
    true,
    {
      wishes: sliced,
      total: allApproved.length
    },
    'Wishes loaded.',
    'OK'
  );
}

/**
 * Mengecek apakah link ?to=... sudah pernah mengisi RSVP (maksimal 1 kali).
 */
function checkRSVP(rawTo) {
  var inviteSlug = normalizeLinkKey(rawTo);
  if (!inviteSlug) {
    return jsonResponse(true, { submitted: false, rsvp: null }, 'No link parameter.', 'OK');
  }

  var existing = findRsvpByGuestId('TO:' + inviteSlug);
  if (!existing) {
    return jsonResponse(true, { submitted: false, rsvp: null }, 'Not submitted yet.', 'OK');
  }

  return jsonResponse(
    true,
    {
      submitted: true,
      rsvp: {
        guest_name: existing.guest_name,
        attendance_status: existing.attendance_status,
        guest_count: existing.guest_count,
        created_at: existing.created_at
      }
    },
    'Already submitted.',
    'OK'
  );
}

/**
 * Menyimpan RSVP maksimal 1 kali per tautan undangan (token, ?to=, atau nama tamu).
 */
function submitRSVP(payload) {
  if (isHoneypotTriggered(payload)) {
    return jsonResponse(false, null, 'Permintaan ditolak.', 'SPAM_DETECTED');
  }

  var token = sanitizeToken(payload.token);
  var inviteTo = sanitizeInputText(payload.invite_to || '', 80);
  var guestName = sanitizeInputText(payload.guest_name, 80);
  var status = String(payload.attendance_status || '').trim().toUpperCase();
  var rawCount = Number(payload.guest_count || 0);

  if (['ATTENDING', 'NOT_ATTENDING'].indexOf(status) === -1) {
    return jsonResponse(false, null, 'Status kehadiran tidak valid.', 'VALIDATION_ERROR');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    var guestId = '';
    var maxGuests = CONFIG.MAX_PUBLIC_GUESTS;

    if (token) {
      var guest = findGuestByToken(token);
      if (!guest) {
        return jsonResponse(false, null, 'Token undangan tidak ditemukan.', 'INVALID_TOKEN');
      }
      guestId = guest.guest_id;
      guestName = guest.guest_name;
      maxGuests = guest.max_guests;
    } else {
      if (!CONFIG.ALLOW_PUBLIC_RSVP) {
        return jsonResponse(
          false,
          null,
          'RSVP hanya tersedia melalui tautan token pribadi.',
          'TOKEN_REQUIRED'
        );
      }
      if (!guestName || guestName.length < 2) {
        return jsonResponse(false, null, 'Nama tamu minimal 2 karakter.', 'VALIDATION_ERROR');
      }
      var inviteSlug = normalizeLinkKey(inviteTo);
      guestId = inviteSlug
        ? 'TO:' + inviteSlug
        : 'NAME:' + (normalizeLinkKey(guestName) || Utilities.getUuid().slice(0, 8));
    }

    var sheet = getSheetOrCreate(SHEETS.RSVP);
    var existingRowIndex = findRsvpRowIndexByGuestId(sheet, guestId);
    if (existingRowIndex > 0) {
      var existingRow = sheet.getRange(existingRowIndex, 1, 1, 7).getValues()[0];
      return jsonResponse(
        false,
        {
          rsvp: {
            rsvp_id: String(existingRow[0] || ''),
            guest_id: String(existingRow[1] || ''),
            guest_name: String(existingRow[2] || ''),
            attendance_status: String(existingRow[3] || ''),
            guest_count: Number(existingRow[4] || 0),
            created_at: String(existingRow[5] || '')
          }
        },
        'Konfirmasi kehadiran untuk undangan ini sudah tercatat sebelumnya (maksimal 1 kali).',
        'ALREADY_SUBMITTED'
      );
    }

    if (
      isRateLimited(
        'rsvp_' + (token || normalizeLinkKey(inviteTo || guestName)),
        CONFIG.RATE_LIMIT_WINDOW_SEC
      )
    ) {
      return jsonResponse(
        false,
        null,
        'Terlalu banyak permintaan. Mohon tunggu beberapa detik.',
        'RATE_LIMITED'
      );
    }

    var guestCount = 0;
    if (status === 'ATTENDING') {
      if (!isValidInt(rawCount) || rawCount < 1 || rawCount > maxGuests) {
        return jsonResponse(
          false,
          null,
          'Jumlah tamu harus antara 1 hingga ' + maxGuests + ' orang.',
          'MAX_GUESTS_EXCEEDED'
        );
      }
      guestCount = rawCount;
    }

    var nowIso = formatJakartaNow();
    var newRsvpId = generateId('RSVP');
    sheet.appendRow([newRsvpId, guestId, guestName, status, guestCount, nowIso, nowIso]);
    var rsvpRecord = {
      rsvp_id: newRsvpId,
      guest_id: guestId,
      guest_name: guestName,
      attendance_status: status,
      guest_count: guestCount,
      created_at: nowIso,
      updated_at: nowIso
    };

    if (token) {
      CacheService.getScriptCache().remove('guest_' + token);
    }

    return jsonResponse(true, { rsvp: rsvpRecord }, 'RSVP berhasil disimpan.', 'OK');
  } finally {
    lock.releaseLock();
  }
}

/**
 * Menyimpan ucapan & doa dengan sanitasi XSS, proteksi formula injection, dan anti-spam.
 */
function submitWish(payload) {
  if (isHoneypotTriggered(payload)) {
    return jsonResponse(false, null, 'Permintaan ditolak.', 'SPAM_DETECTED');
  }

  var token = sanitizeToken(payload.token);
  var guestName = sanitizeInputText(payload.guest_name, 80);
  var message = sanitizeInputText(payload.message, 450);

  if (!guestName || guestName.length < 2) {
    return jsonResponse(false, null, 'Nama pengirim minimal 2 karakter.', 'VALIDATION_ERROR');
  }
  if (!message || message.length < 3) {
    return jsonResponse(false, null, 'Ucapan minimal 3 karakter.', 'VALIDATION_ERROR');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    var rateKey = 'wish_' + (token || guestName.toLowerCase());
    if (isRateLimited(rateKey, CONFIG.RATE_LIMIT_WINDOW_SEC)) {
      return jsonResponse(
        false,
        null,
        'Mohon tunggu sejenak sebelum mengirim ucapan berikutnya.',
        'RATE_LIMITED'
      );
    }

    var guestId = 'PUBLIC';
    if (token) {
      var guest = findGuestByToken(token);
      if (guest) {
        guestId = guest.guest_id;
      }
    }

    var sheet = getSheetOrCreate(SHEETS.WISHES);
    var values = sheet.getDataRange().getValues();
    var startCheck = Math.max(1, values.length - 15);
    for (var i = startCheck; i < values.length; i++) {
      if (
        String(values[i][2] || '').trim().toLowerCase() === guestName.toLowerCase() &&
        String(values[i][3] || '').trim().toLowerCase() === message.toLowerCase()
      ) {
        return jsonResponse(false, null, 'Ucapan yang sama sudah tercatat.', 'DUPLICATE_WISH');
      }
    }

    var wishId = generateId('WISH');
    var nowIso = formatJakartaNow();
    var status = CONFIG.DEFAULT_WISH_STATUS;

    sheet.appendRow([wishId, guestId, guestName, message, status, nowIso]);

    if (status === 'APPROVED') {
      CacheService.getScriptCache().remove('wishes_approved_all');
    }

    return jsonResponse(
      true,
      {
        wish: {
          wish_id: wishId,
          guest_id: guestId,
          guest_name: guestName,
          message: message,
          status: status,
          created_at: nowIso
        }
      },
      'Ucapan berhasil dikirim.',
      'OK'
    );
  } finally {
    lock.releaseLock();
  }
}

/**
 * Mencatat kunjungan undangan dengan deduplikasi singkat agar tidak membanjiri sheet.
 */
function recordVisit(payload) {
  var token = sanitizeToken(payload && payload.token);
  var guestLabel = sanitizeInputText((payload && payload.guest_label) || 'ANONYMOUS', 80);

  var guestId = 'ANONYMOUS';
  if (token) {
    var guest = findGuestByToken(token);
    if (guest) {
      guestId = guest.guest_id;
    }
  } else if (guestLabel && guestLabel !== 'Tamu Undangan Terhormat') {
    guestId = 'TO:' + guestLabel;
  }

  var cache = CacheService.getScriptCache();
  var dedupKey = 'visit_' + guestId.replace(/[^A-Za-z0-9_:-]/g, '').slice(0, 48);
  if (cache.get(dedupKey)) {
    return jsonResponse(true, { deduplicated: true }, 'Visit already recorded recently.', 'OK');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getSheetOrCreate(SHEETS.VISITORS);
    var visitorId = generateId('VIS');
    var nowIso = formatJakartaNow();
    sheet.appendRow([visitorId, guestId, nowIso]);
    cache.put(dedupKey, '1', CONFIG.VISIT_DEDUP_WINDOW_SEC);

    return jsonResponse(
      true,
      { visitor_id: visitorId, guest_id: guestId, visited_at: nowIso },
      'Visit recorded.',
      'OK'
    );
  } finally {
    lock.releaseLock();
  }
}

/* ============================================================================
 * ADMIN AUTH & PROTECTED ADMIN ENDPOINTS
 * ========================================================================== */

function adminLogin(payload) {
  var cache = CacheService.getScriptCache();
  if (cache.get('admin_locked')) {
    return jsonResponse(
      false,
      null,
      'Terlalu banyak percobaan login gagal. Coba lagi dalam 5 menit.',
      'ADMIN_LOCKED'
    );
  }

  var password = String((payload && payload.password) || '');
  if (!password) {
    return jsonResponse(false, null, 'Kata sandi admin wajib diisi.', 'VALIDATION_ERROR');
  }

  var verification = verifyAdminPassword(password);
  if (!verification.valid) {
    var failCount = Number(cache.get('admin_fail_count') || 0) + 1;
    cache.put('admin_fail_count', String(failCount), CONFIG.ADMIN_LOCKOUT_SEC);
    if (failCount >= CONFIG.ADMIN_MAX_FAILURES) {
      cache.put('admin_locked', '1', CONFIG.ADMIN_LOCKOUT_SEC);
    }
    return jsonResponse(false, null, 'Kata sandi admin salah.', 'INVALID_PASSWORD');
  }

  cache.remove('admin_fail_count');
  var adminToken = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().slice(0, 8);
  cache.put('admin_sess_' + adminToken, '1', CONFIG.ADMIN_SESSION_TTL_SEC);

  return jsonResponse(
    true,
    {
      admin_token: adminToken,
      expires_in: CONFIG.ADMIN_SESSION_TTL_SEC,
      is_default_password: verification.isDefault
    },
    'Login admin berhasil.',
    'OK'
  );
}

function adminLogout(payload) {
  var adminToken = sanitizeToken(payload && payload.admin_token);
  if (adminToken) {
    CacheService.getScriptCache().remove('admin_sess_' + adminToken);
  }
  return jsonResponse(true, { logged_out: true }, 'Sesi admin ditutup.', 'OK');
}

function withAdminAuth(payload, handler) {
  var adminToken = sanitizeToken(payload && payload.admin_token);
  if (!adminToken || !CacheService.getScriptCache().get('admin_sess_' + adminToken)) {
    return jsonResponse(
      false,
      null,
      'Sesi admin tidak valid atau telah berakhir. Silakan masuk kembali.',
      'UNAUTHORIZED'
    );
  }
  return handler(payload);
}

function adminChangePassword(payload) {
  var currentPassword = String(payload.current_password || '');
  var newPassword = String(payload.new_password || '');

  if (newPassword.length < 6 || newPassword.length > 64) {
    return jsonResponse(
      false,
      null,
      'Kata sandi baru harus 6 hingga 64 karakter.',
      'VALIDATION_ERROR'
    );
  }

  var verification = verifyAdminPassword(currentPassword);
  if (!verification.valid) {
    return jsonResponse(false, null, 'Kata sandi saat ini salah.', 'INVALID_PASSWORD');
  }

  var salt = Utilities.getUuid().slice(0, 16);
  var hash = hashPassword(newPassword, salt);
  var props = PropertiesService.getScriptProperties();
  props.setProperties({
    ADMIN_PASSWORD_SALT: salt,
    ADMIN_PASSWORD_HASH: hash
  });

  return jsonResponse(true, { updated: true }, 'Kata sandi admin berhasil diperbarui.', 'OK');
}

function adminGetDashboard() {
  var guestsSheet = getSheetOrCreate(SHEETS.GUESTS);
  var rsvpSheet = getSheetOrCreate(SHEETS.RSVP);
  var wishesSheet = getSheetOrCreate(SHEETS.WISHES);
  var visitorsSheet = getSheetOrCreate(SHEETS.VISITORS);

  var guestsRows = guestsSheet.getDataRange().getValues();
  var rsvpRows = rsvpSheet.getDataRange().getValues();
  var wishRows = wishesSheet.getDataRange().getValues();
  var visitorRows = visitorsSheet.getDataRange().getValues();

  var guests = [];
  for (var g = 1; g < guestsRows.length; g++) {
    guests.push({
      guest_id: String(guestsRows[g][0] || ''),
      guest_name: String(guestsRows[g][1] || ''),
      invitation_token: String(guestsRows[g][2] || ''),
      max_guests: clampInt(guestsRows[g][3] || 2, 1, 10),
      created_at: String(guestsRows[g][4] || '')
    });
  }

  var rsvps = [];
  var attendingCount = 0;
  var notAttendingCount = 0;
  var totalPax = 0;
  for (var r = rsvpRows.length - 1; r >= 1; r--) {
    var status = String(rsvpRows[r][3] || '');
    var count = Number(rsvpRows[r][4] || 0);
    if (status === 'ATTENDING') {
      attendingCount++;
      totalPax += count;
    } else if (status === 'NOT_ATTENDING') {
      notAttendingCount++;
    }
    rsvps.push({
      rsvp_id: String(rsvpRows[r][0] || ''),
      guest_id: String(rsvpRows[r][1] || ''),
      guest_name: String(rsvpRows[r][2] || ''),
      attendance_status: status,
      guest_count: count,
      created_at: String(rsvpRows[r][5] || ''),
      updated_at: String(rsvpRows[r][6] || '')
    });
  }

  var wishes = [];
  var pendingWishes = 0;
  var approvedWishes = 0;
  for (var w = wishRows.length - 1; w >= 1; w--) {
    var wStatus = String(wishRows[w][4] || 'PENDING').toUpperCase();
    if (wStatus === 'PENDING') pendingWishes++;
    if (wStatus === 'APPROVED') approvedWishes++;
    wishes.push({
      wish_id: String(wishRows[w][0] || ''),
      guest_id: String(wishRows[w][1] || ''),
      guest_name: String(wishRows[w][2] || ''),
      message: String(wishRows[w][3] || ''),
      status: wStatus,
      created_at: String(wishRows[w][5] || '')
    });
  }

  return jsonResponse(
    true,
    {
      stats: {
        total_guests: guests.length,
        total_rsvps: rsvps.length,
        attending_rsvps: attendingCount,
        not_attending_rsvps: notAttendingCount,
        total_pax: totalPax,
        total_wishes: wishes.length,
        pending_wishes: pendingWishes,
        approved_wishes: approvedWishes,
        total_visits: Math.max(0, visitorRows.length - 1)
      },
      guests: guests,
      rsvps: rsvps,
      wishes: wishes,
      config: readConfigObject()
    },
    'Dashboard loaded.',
    'OK'
  );
}

function adminSaveConfig(payload) {
  var incoming = payload && payload.config;
  if (!incoming || typeof incoming !== 'object') {
    return jsonResponse(false, null, 'Data konfigurasi tidak valid.', 'VALIDATION_ERROR');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getSheetOrCreate(SHEETS.CONFIG);
    var values = sheet.getDataRange().getValues();
    var rowMap = {};
    for (var i = 1; i < values.length; i++) {
      var existingKey = String(values[i][0] || '').trim();
      if (existingKey) {
        rowMap[existingKey] = i + 1;
      }
    }

    var nowIso = formatJakartaNow();
    for (var k = 0; k < EDITABLE_CONFIG_KEYS.length; k++) {
      var sectionKey = EDITABLE_CONFIG_KEYS[k];
      if (incoming[sectionKey] === undefined) continue;

      var serialized = JSON.stringify(incoming[sectionKey]);
      if (serialized.length > 48000) {
        return jsonResponse(
          false,
          null,
          'Ukuran data ' + sectionKey + ' melebihi batas sel Google Sheets.',
          'PAYLOAD_TOO_LARGE'
        );
      }

      if (rowMap[sectionKey]) {
        sheet.getRange(rowMap[sectionKey], 1, 1, 3).setValues([[sectionKey, serialized, nowIso]]);
      } else {
        sheet.appendRow([sectionKey, serialized, nowIso]);
      }
    }

    CacheService.getScriptCache().remove('public_config_json');
    return jsonResponse(true, { config: readConfigObject() }, 'Konfigurasi berhasil disimpan.', 'OK');
  } finally {
    lock.releaseLock();
  }
}

function adminResetConfig() {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getSheetOrCreate(SHEETS.CONFIG);
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.deleteRows(2, lastRow - 1);
    }
    CacheService.getScriptCache().remove('public_config_json');
    return jsonResponse(true, { config: {} }, 'Konfigurasi dikembalikan ke default.', 'OK');
  } finally {
    lock.releaseLock();
  }
}

function adminAddGuest(payload) {
  var guestName = sanitizeInputText(payload.guest_name, 80);
  var rawToken = sanitizeToken(payload.invitation_token || '');
  var maxGuests = clampInt(payload.max_guests || 2, 1, 10);

  if (!guestName || guestName.length < 2) {
    return jsonResponse(false, null, 'Nama tamu minimal 2 karakter.', 'VALIDATION_ERROR');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var token = rawToken || generateGuestToken(guestName);
    if (findGuestByToken(token)) {
      return jsonResponse(
        false,
        null,
        'Token undangan "' + token + '" sudah dipakai tamu lain.',
        'DUPLICATE_TOKEN'
      );
    }

    var sheet = getSheetOrCreate(SHEETS.GUESTS);
    var guestId = generateId('G');
    var nowIso = formatJakartaNow();
    sheet.appendRow([guestId, guestName, token, maxGuests, nowIso]);

    return jsonResponse(
      true,
      {
        guest: {
          guest_id: guestId,
          guest_name: guestName,
          invitation_token: token,
          max_guests: maxGuests,
          created_at: nowIso
        }
      },
      'Tamu berhasil ditambahkan.',
      'OK'
    );
  } finally {
    lock.releaseLock();
  }
}

function adminDeleteGuest(payload) {
  var guestId = String(payload.guest_id || '').trim();
  if (!guestId) {
    return jsonResponse(false, null, 'guest_id wajib diisi.', 'VALIDATION_ERROR');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getSheetOrCreate(SHEETS.GUESTS);
    var values = sheet.getDataRange().getValues();
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][0] || '').trim() === guestId) {
        var token = String(values[i][2] || '').trim();
        sheet.deleteRow(i + 1);
        if (token) {
          CacheService.getScriptCache().remove('guest_' + token);
        }
        return jsonResponse(true, { deleted_id: guestId }, 'Tamu dihapus.', 'OK');
      }
    }
    return jsonResponse(false, null, 'Tamu tidak ditemukan.', 'NOT_FOUND');
  } finally {
    lock.releaseLock();
  }
}

function adminUpdateWishStatus(payload) {
  var wishId = String(payload.wish_id || '').trim();
  var newStatus = String(payload.status || '').trim().toUpperCase();
  if (!wishId || ['APPROVED', 'PENDING', 'REJECTED'].indexOf(newStatus) === -1) {
    return jsonResponse(false, null, 'Parameter status ucapan tidak valid.', 'VALIDATION_ERROR');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getSheetOrCreate(SHEETS.WISHES);
    var values = sheet.getDataRange().getValues();
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][0] || '').trim() === wishId) {
        sheet.getRange(i + 1, 5).setValue(newStatus);
        CacheService.getScriptCache().remove('wishes_approved_all');
        return jsonResponse(
          true,
          { wish_id: wishId, status: newStatus },
          'Status ucapan diperbarui.',
          'OK'
        );
      }
    }
    return jsonResponse(false, null, 'Ucapan tidak ditemukan.', 'NOT_FOUND');
  } finally {
    lock.releaseLock();
  }
}

/* ============================================================================
 * INTERNAL HELPERS
 * ========================================================================== */

function verifyAdminPassword(password) {
  var props = PropertiesService.getScriptProperties();
  var storedHash = props.getProperty('ADMIN_PASSWORD_HASH');
  var storedSalt = props.getProperty('ADMIN_PASSWORD_SALT');

  if (!storedHash || !storedSalt) {
    return {
      valid: password === CONFIG.DEFAULT_ADMIN_PASSWORD,
      isDefault: true
    };
  }

  return {
    valid: hashPassword(password, storedSalt) === storedHash,
    isDefault: false
  };
}

function hashPassword(password, salt) {
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(salt) + ':' + String(password)
  );
  var hex = '';
  for (var i = 0; i < bytes.length; i++) {
    var b = (bytes[i] + 256) % 256;
    hex += (b < 16 ? '0' : '') + b.toString(16);
  }
  return hex;
}

function readConfigObject() {
  var sheet = getSheetOrCreate(SHEETS.CONFIG);
  var values = sheet.getDataRange().getValues();
  var configObj = {};

  for (var i = 1; i < values.length; i++) {
    var key = String(values[i][0] || '').trim();
    var rawJson = String(values[i][1] || '').trim();
    if (!key || EDITABLE_CONFIG_KEYS.indexOf(key) === -1 || !rawJson) continue;
    try {
      configObj[key] = JSON.parse(rawJson);
    } catch (_err) {
      // Abaikan sel JSON yang rusak
    }
  }
  return configObj;
}

function normalizeLinkKey(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function generateGuestToken(guestName) {
  var prefix = String(guestName || 'TAMU')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
  if (!prefix) prefix = 'TAMU';
  var suffix = Utilities.getUuid().replace(/-/g, '').slice(0, 4).toUpperCase();
  return prefix + '-' + suffix;
}

function getSheetOrCreate(spec) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(spec.name);
  if (!sheet) {
    setupDatabase();
    sheet = ss.getSheetByName(spec.name);
  }
  return sheet;
}

function findGuestByToken(token) {
  var sheet = getSheetOrCreate(SHEETS.GUESTS);
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    if (String(row[2] || '').trim() === token) {
      return {
        guest_id: String(row[0] || ''),
        guest_name: String(row[1] || ''),
        invitation_token: String(row[2] || ''),
        max_guests: clampInt(row[3] || 2, 1, 10)
      };
    }
  }
  return null;
}

function findRsvpByGuestId(guestId) {
  var sheet = getSheetOrCreate(SHEETS.RSVP);
  var rowIdx = findRsvpRowIndexByGuestId(sheet, guestId);
  if (rowIdx <= 0) return null;
  var row = sheet.getRange(rowIdx, 1, 1, 7).getValues()[0];
  return {
    rsvp_id: String(row[0] || ''),
    guest_id: String(row[1] || ''),
    guest_name: String(row[2] || ''),
    attendance_status: String(row[3] || ''),
    guest_count: Number(row[4] || 0),
    created_at: String(row[5] || ''),
    updated_at: String(row[6] || '')
  };
}

function findRsvpRowIndexByGuestId(sheet, guestId) {
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][1] || '').trim() === guestId) {
      return i + 1;
    }
  }
  return -1;
}

function parsePostBody(e) {
  if (!e || !e.postData || !e.postData.contents) return null;
  try {
    return JSON.parse(e.postData.contents);
  } catch (_err) {
    return null;
  }
}

function sanitizeToken(raw) {
  return String(raw || '')
    .trim()
    .replace(/[^A-Za-z0-9_-]/g, '')
    .slice(0, 64);
}

function stripControlCharsGas(str) {
  var out = '';
  for (var i = 0; i < str.length; i++) {
    var code = str.charCodeAt(i);
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      out += str.charAt(i);
    }
  }
  return out;
}

function sanitizeInputText(raw, maxLen) {
  var noHtml = String(raw || '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '');
  var cleaned = stripControlCharsGas(noHtml)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen || 300);

  if (/^[=+\-@\t\r]/.test(cleaned)) {
    cleaned = "'" + cleaned;
  }
  return cleaned;
}

function isHoneypotTriggered(payload) {
  return Boolean(payload && String(payload.website || '').trim() !== '');
}

function isRateLimited(key, windowSec) {
  var cache = CacheService.getScriptCache();
  var safeKey = 'rl_' + key.replace(/[^A-Za-z0-9_]/g, '').slice(0, 48);
  if (cache.get(safeKey)) {
    return true;
  }
  cache.put(safeKey, '1', windowSec);
  return false;
}

function isValidInt(val) {
  return typeof val === 'number' && isFinite(val) && Math.floor(val) === val;
}

function clampInt(val, min, max) {
  var n = parseInt(val, 10);
  if (isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function formatJakartaNow() {
  return Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function generateId(prefix) {
  return prefix + '-' + Utilities.getUuid().slice(0, 8).toUpperCase();
}

function jsonResponse(ok, data, message, code) {
  var body = {
    ok: Boolean(ok),
    data: data === undefined ? null : data,
    message: String(message || ''),
    code: String(code || (ok ? 'OK' : 'ERROR'))
  };
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON
  );
}
