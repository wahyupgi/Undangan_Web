# Undangan Pernikahan Digital — Premium Cinematic Edition

Website undangan pernikahan digital bergaya editorial mewah (*Ivory, Champagne Gold, Cream & Soft Brown*) yang dibangun dengan **Vue 3 Composition API**, **Vite**, **Tailwind CSS**, **GSAP + ScrollTrigger**, **Lenis**, **Swiper.js**, **Howler.js**, dan **Google Sheets + Google Apps Script** sebagai backend tanpa server tambahan.

---

## 1. Fitur Utama

- **Opening Cover Cinematic:** Tirai pembuka (*split silk curtains*), monogram eksklusif, nama tamu dinamis dari URL (`?to=` / `?guest=`), dan tombol *Buka Undangan*.
- **Background Music:** Musik instrumental romantis (*looping*, *fade-in* halus via Howler.js) dengan kontrol *floating rotating disc* serta jeda otomatis saat video prewedding diputar.
- **Hero & Sacred Quote:** *Multi-layer parallax*, *Ken Burns effect*, ornamentasi SVG *line-drawing*, dan *word-by-word masked text reveal*.
- **Bride & Groom:** Tata letak editorial asimetris dengan *clip-path curtain image reveal* dan tautan Instagram.
- **Countdown & Save to Calendar:** Hitung mundur *real-time* zona waktu **Asia/Jakarta (`+07:00`)**, tombol *Simpan ke Google Calendar*, serta ekspor file `.ics`.
- **Wedding Event & Love Story:** Kartu arsitektural Akad & Resepsi lengkap dengan tombol Google Maps, serta *timeline* perjalanan cinta dengan garis SVG yang tergambar mengikuti *scroll*.
- **Gallery & Lightbox:** *Horizontal scroll showcase* (desktop), *Swiper.js slider*, *masonry grid*, dan *fullscreen swipeable lightbox*.
- **Prewedding Cinema:** Pemutar video HTML5 (atau YouTube opsional) dengan animasi *letterbox*.
- **RSVP & Ucapan Terintegrasi Google Sheets:** Validasi sisi klien & server, *upsert* berbasis token agar tidak duplikat, proteksi XSS & *formula injection*, *honeypot anti-spam*, serta moderasi ucapan berbasis status `APPROVED`.
- **Wedding Gift:** Rekening bank dengan tombol *Salin Rekening*, QRIS opsional, dan alamat pengiriman kado.
- **Aksesibilitas & Performa:** Gambar responsif `.avif` & `.webp`, adaptasi jumlah partikel kelopak bunga untuk perangkat *mobile/low-end*, serta dukungan `prefers-reduced-motion`.

---

## 2. Instalasi & Menjalankan Secara Lokal

### Prasyarat
- **Node.js** v20+ dan **npm** v10+

### Langkah Instalasi

```bash
# 1. Masuk ke folder project
cd Undangan_Web

# 2. Install seluruh dependency
npm install

# 3. Salin file environment (opsional untuk mode lokal tanpa Apps Script)
cp .env.example .env

# 4. Jalankan server development
npm run dev
```

Buka browser pada URL yang muncul (umumnya `http://localhost:5173`).

> **Catatan:** Website tetap berjalan normal (menampilkan seluruh foto, animasi, musik, video, serta contoh ucapan pratinjau) meskipun `VITE_GOOGLE_SCRIPT_URL` belum diisi.

---

## 3. Konfigurasi Google Sheets & Deployment Google Apps Script

Seluruh database menggunakan satu file **Google Sheets** yang bersifat **Private** (tidak perlu dibagikan publik).

### Langkah 1: Buat Google Spreadsheet & Apps Script
1. Buat Google Spreadsheet baru di Google Drive (mis. `Database Undangan Aurelia & Dimas`).
2. Buka menu **Extensions → Apps Script**.
3. Hapus isi default `Code.gs`, lalu salin seluruh isi file [`backend/google-apps-script/Code.gs`](backend/google-apps-script/Code.gs) ke editor Apps Script.
4. *(Opsional)* Buka **Project Settings** (ikon roda gigi) → centang **Show "appsscript.json" manifest file in editor**, lalu samakan isinya dengan [`backend/google-apps-script/appsscript.json`](backend/google-apps-script/appsscript.json) agar timezone terkunci ke `Asia/Jakarta`.

### Langkah 2: Inisialisasi Sheet Otomatis (`setupDatabase`)
1. Di editor Apps Script, pilih fungsi **`setupDatabase`** pada dropdown fungsi di toolbar atas.
2. Klik **Run** dan berikan izin akses (*Authorize access*) ke Spreadsheet Anda.
3. Fungsi ini otomatis membuat 4 sheet berikut (aman dijalankan ulang, **tidak menghapus data lama**):
   - **`Guests`**: `guest_id`, `guest_name`, `invitation_token`, `max_guests`, `created_at`
   - **`RSVP`**: `rsvp_id`, `guest_id`, `guest_name`, `attendance_status`, `guest_count`, `created_at`, `updated_at`
   - **`Wishes`**: `wish_id`, `guest_id`, `guest_name`, `message`, `status`, `created_at`
   - **`Visitors`**: `visitor_id`, `guest_id`, `visited_at`

### Langkah 3: Deploy Web App
1. Klik **Deploy → New deployment**.
2. Pada *Select type*, pilih **Web app**.
3. Isi konfigurasi:
   - **Description**: `Wedding Invitation API v1`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone` *(agar tamu dapat mengakses endpoint tanpa login Google)*
4. Klik **Deploy**, lalu salin **Web app URL** (berformat `https://script.google.com/macros/s/.../exec`).

### Langkah 4: Hubungkan ke Frontend
Masukkan Web App URL tersebut ke file `.env`:

```env
VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/PASTE_URL_ANDA_DI_SINI/exec
```

---

## 4. Cara Mengelola Tamu, URL Personal, Token & Moderasi

### A. URL Personal (Tampilan Nama Saja)
Gunakan parameter `?to=`:
```text
https://domain-anda.com/?to=Bapak%20Wahyu
```
Nama `"Bapak Wahyu"` akan muncul di sampul undangan dan otomatis mengisi kolom nama pada form RSVP & Ucapan.

### B. URL dengan Token Unik (Tervalidasi & Upsert RSVP)
Tambahkan baris tamu di sheet **`Guests`**, misalnya:
| guest_id | guest_name | invitation_token | max_guests | created_at |
| :--- | :--- | :--- | :--- | :--- |
| G-001 | Bapak Wahyu Santoso | WAHYU2027 | 2 | 2027-08-01T09:00:00+07:00 |

Lalu bagikan tautan:
```text
https://domain-anda.com/?guest=WAHYU2027
```
Keunggulan mode token:
- Sistem memverifikasi nama tamu & batas maksimal tamu (`max_guests`) langsung dari Google Sheets.
- Jika tamu mengirim ulang RSVP dengan token yang sama, data pada sheet `RSVP` akan **di-update (upsert)**, bukan diduplikasi.
- Daftar tamu lengkap (`Guests`) dan daftar RSVP lain **tidak pernah diekspos** ke endpoint publik.

### C. Moderasi Ucapan (`Wishes`)
- Secara default, ucapan baru disimpan dengan status **`PENDING`** agar aman dari spam.
- Untuk menayangkan ucapan di website, ubah kolom **`status`** pada sheet `Wishes` menjadi **`APPROVED`** (cache otomatis diperbarui maksimal dalam 60 detik).
- Jika ingin ucapan langsung tampil otomatis tanpa moderasi manual, ubah `DEFAULT_WISH_STATUS: 'PENDING'` menjadi `'APPROVED'` di `Code.gs` lalu deploy ulang versi baru Web App.

---

## 5. Panel Kontrol Admin Online (`#admin`)

Website dilengkapi **Panel Kontrol Admin tersembunyi** yang hanya terbuka jika Anda menambahkan `#admin` pada URL (misalnya `https://domain-anda.com/#admin` atau `http://localhost:5173/#admin`). Pengunjung undangan publik tidak melihat tombol atau menu admin apa pun, dan modul admin hanya dimuat saat `#admin` dibuka.

### A. Mengaktifkan Backend Admin pada Google Apps Script
Jika Anda baru memperbarui [`backend/google-apps-script/Code.gs`](backend/google-apps-script/Code.gs):
1. Salin seluruh isi terbaru [`Code.gs`](backend/google-apps-script/Code.gs) ke editor Google Apps Script Anda lalu simpan (**Ctrl + S**).
2. Jalankan fungsi **`setupDatabase`** satu kali lagi untuk memastikan tab **`Config`** otomatis dibuat (data lama tidak akan terhapus).
3. Klik **Deploy → Manage deployments → Edit (ikon pensil) → Version: New version → Deploy** agar URL Web App Anda aktif dengan fitur Admin terbaru.

### B. Login & Keamanan
- Buka `https://domain-anda.com/#admin`.
- Kata sandi awal default: **`wedding2027`**.
- **Sangat disarankan:** Segera buka tab **Keamanan** di dalam panel admin untuk mengganti kata sandi (tersimpan sebagai hash SHA-256 + salt di `PropertiesService` Apps Script).

### C. Fitur di Panel Admin
- **Edit Konten:** Ubah nama mempelai, orang tua, tanggal & lokasi acara, kisah cinta, judul/link musik & video, nomor rekening, toggle fitur, serta URL foto (mendukung link gambar langsung maupun link share **Google Drive** *Anyone with the link*).
- **Tamu & WA:** Buat link undangan personal (`?to=` maupun `?guest=TOKEN`), salin tautan, dan kirim langsung via WhatsApp.
- **RSVP:** Lihat rekap kehadiran, total perkiraan tamu, dan unduh file CSV.
- **Ucapan:** Moderasi ucapan (`APPROVED`, `PENDING`, `REJECTED`) langsung dengan satu klik.

---

## 6. Kustomisasi Konten & Penggantian Aset (Mode Kode / Lokal)

Seluruh data pasangan, jadwal acara, kisah cinta, galeri, rekening, warna, animasi, dan *feature toggles* diatur dari **satu file terpusat**:
- [`src/config/wedding.js`](src/config/wedding.js)

Lokasi penyimpanan aset:
- **Foto Pasangan** (`cover`, `hero`, `bride`, `groom`, `closing`): `public/images/couple/` (format `*-800.webp`, `*-1600.webp`, `*-800.avif`, `*-1600.avif`)
- **Foto Galeri** (`gallery-1` s.d. `gallery-6`): `public/images/gallery/`
- **Ornamen SVG & QRIS**: `public/images/decorations/`
- **Musik Latar**: `public/music/wedding-theme.mp3`
- **Video Prewedding**: `public/videos/prewedding.mp4` (atau ubah `media.video.type` ke `'youtube'` di `src/config/wedding.js`)

Jika Anda mengganti foto mentah dan ingin memproses ulang `.webp`/`.avif`, musik, atau video secara otomatis, lihat script utilitas [`scripts/generate-media.mjs`](scripts/generate-media.mjs).

---

## 7. Deployment Frontend (Vercel / Cloudflare Pages)

### Vercel
1. Hubungkan repositori ke Vercel (atau jalankan `npx vercel`).
2. Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`.
3. Tambahkan Environment Variable **`VITE_GOOGLE_SCRIPT_URL`** di dashboard Vercel sebelum deploy.
4. File [`vercel.json`](vercel.json) sudah disiapkan untuk *SPA fallback* dan *cache headers* aset statis.

### Cloudflare Pages
1. Hubungkan repositori di Cloudflare Pages.
2. Build Command: `npm run build`, Build Output Directory: `dist`.
3. Tambahkan Environment Variable **`VITE_GOOGLE_SCRIPT_URL`** di *Settings → Environment variables*.

---

## 8. Pengujian & Verifikasi Kualitas

Jalankan perintah berikut untuk verifikasi lokal:

```bash
# Pemeriksaan kode (ESLint)
npm run lint

# Unit test, component test, & simulasi VM Google Apps Script
npm run test

# Build produksi
npm run build
```

### Troubleshooting Umum
- **CORS Error saat POST ke Google Apps Script:** Pastikan Web App di-deploy dengan akses *Anyone* dan jangan mengubah header `Content-Type: text/plain;charset=utf-8` di [`src/services/api.js`](src/services/api.js) (Google Apps Script menolak *preflight* `OPTIONS` untuk `application/json`).
- **Perubahan `Code.gs` tidak terasa di Web App:** Setiap mengedit `Code.gs`, pilih **Deploy → Manage deployments → Edit (ikon pensil) → Version: New version → Deploy**.
- **Musik tidak berputar otomatis sebelum klik:** Ini adalah kebijakan standar *autoplay* browser modern; musik dirancang mulai memutar dengan *fade-in* tepat saat tombol **Buka Undangan** diklik.
