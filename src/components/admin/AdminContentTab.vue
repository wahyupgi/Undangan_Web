<template>
  <div class="space-y-6">
    <!-- Sub-tabs + Save Bar -->
    <div
      class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-champagne/35 bg-ivory p-4 shadow-sm"
    >
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="tab in subTabs"
          :key="tab.id"
          type="button"
          class="rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors"
          :class="
            activeSubTab === tab.id
              ? 'bg-brown-espresso text-ivory'
              : 'bg-cream/70 text-brown-soft hover:text-brown-espresso'
          "
          @click="activeSubTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
          :disabled="saving"
          @click="confirmReset"
        >
          <RotateCcw class="h-3.5 w-3.5" />
          <span>Reset Default</span>
        </button>

        <AnimatedButton variant="dark" class="px-5 py-2" :loading="saving" @click="saveAll">
          <Save class="h-3.5 w-3.5" />
          <span>Simpan Perubahan</span>
        </AnimatedButton>
      </div>
    </div>

    <!-- Tip Banner for Google Drive Photos -->
    <div class="rounded-2xl border border-champagne/30 bg-cream/60 px-4 py-3 text-xs text-brown-warm">
      <strong>Tips URL Foto:</strong> Anda bisa menempel link gambar langsung (<code>https://...</code>),
      path lokal (<code>/images/couple/hero</code>), atau link share <strong>Google Drive</strong>
      (pastikan akses Drive diset <em>Anyone with the link / Viewer</em> — otomatis dikonversi).
    </div>

    <!-- SUB-TAB 1: MEMPELAI & FOTO UTAMA -->
    <div v-if="activeSubTab === 'couple'" class="space-y-6">
      <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
        <h3 class="font-serif text-2xl font-medium text-brown-espresso">Identitas &amp; Foto Utama</h3>
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label class="field-label">Judul Pasangan</label>
            <input v-model="draft.couple.displayTitle" type="text" class="field-input" />
          </div>
          <div>
            <label class="field-label">Monogram (Inisial)</label>
            <input v-model="draft.couple.monogram" type="text" maxlength="6" class="field-input" />
          </div>
          <div>
            <label class="field-label">URL / Path Foto Cover (Sampul Depan)</label>
            <input v-model="draft.media.coverImageBase" type="text" class="field-input" />
          </div>
          <div>
            <label class="field-label">URL / Path Foto Hero (Fullscreen Atas)</label>
            <input v-model="draft.media.heroImageBase" type="text" class="field-input" />
          </div>
          <div class="sm:col-span-2">
            <label class="field-label">URL / Path Foto Penutup (Closing)</label>
            <input v-model="draft.media.closingImageBase" type="text" class="field-input" />
          </div>
        </div>
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <!-- Bride -->
        <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
          <h3 class="font-serif text-2xl font-medium text-brown-espresso">Mempelai Wanita (Bride)</h3>
          <div class="mt-4 space-y-3.5">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="field-label">Nama Panggilan</label>
                <input v-model="draft.couple.bride.shortName" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">Kota Asal</label>
                <input v-model="draft.couple.bride.origin" type="text" class="field-input" />
              </div>
            </div>
            <div>
              <label class="field-label">Nama Lengkap &amp; Gelar</label>
              <input v-model="draft.couple.bride.fullName" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Keterangan Anak</label>
              <input v-model="draft.couple.bride.daughterOf" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Nama Orang Tua</label>
              <input v-model="draft.couple.bride.parents" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Alamat</label>
              <input v-model="draft.couple.bride.address" type="text" class="field-input" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="field-label">Username Instagram</label>
                <input v-model="draft.couple.bride.instagram" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">URL Instagram</label>
                <input v-model="draft.couple.bride.instagramUrl" type="url" class="field-input" />
              </div>
            </div>
            <div>
              <label class="field-label">Bio Singkat</label>
              <textarea v-model="draft.couple.bride.bio" rows="3" class="field-input" />
            </div>
            <div>
              <label class="field-label">URL / Path Foto Mempelai Wanita</label>
              <input v-model="draft.couple.bride.imageBase" type="text" class="field-input" />
              <img
                :src="previewUrl(draft.couple.bride.imageBase)"
                alt="Preview Bride"
                class="mt-2 h-24 w-20 rounded-lg border border-champagne/30 object-cover"
              />
            </div>
          </div>
        </div>

        <!-- Groom -->
        <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
          <h3 class="font-serif text-2xl font-medium text-brown-espresso">Mempelai Pria (Groom)</h3>
          <div class="mt-4 space-y-3.5">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="field-label">Nama Panggilan</label>
                <input v-model="draft.couple.groom.shortName" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">Kota Asal</label>
                <input v-model="draft.couple.groom.origin" type="text" class="field-input" />
              </div>
            </div>
            <div>
              <label class="field-label">Nama Lengkap &amp; Gelar</label>
              <input v-model="draft.couple.groom.fullName" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Keterangan Anak</label>
              <input v-model="draft.couple.groom.sonOf" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Nama Orang Tua</label>
              <input v-model="draft.couple.groom.parents" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Alamat</label>
              <input v-model="draft.couple.groom.address" type="text" class="field-input" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="field-label">Username Instagram</label>
                <input v-model="draft.couple.groom.instagram" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">URL Instagram</label>
                <input v-model="draft.couple.groom.instagramUrl" type="url" class="field-input" />
              </div>
            </div>
            <div>
              <label class="field-label">Bio Singkat</label>
              <textarea v-model="draft.couple.groom.bio" rows="3" class="field-input" />
            </div>
            <div>
              <label class="field-label">URL / Path Foto Mempelai Pria</label>
              <input v-model="draft.couple.groom.imageBase" type="text" class="field-input" />
              <img
                :src="previewUrl(draft.couple.groom.imageBase)"
                alt="Preview Groom"
                class="mt-2 h-24 w-20 rounded-lg border border-champagne/30 object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 2: ACARA & KUTIPAN -->
    <div v-if="activeSubTab === 'events'" class="space-y-6">
      <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
        <h3 class="font-serif text-2xl font-medium text-brown-espresso">Tanggal Utama, Kutipan &amp; Penutup</h3>
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label class="field-label">Target Countdown ISO (+07:00 WIB)</label>
            <input v-model="draft.wedding.dateIso" type="text" class="field-input" />
          </div>
          <div>
            <label class="field-label">Teks Tanggal Tampil</label>
            <input v-model="draft.wedding.displayDate" type="text" class="field-input" />
          </div>
          <div>
            <label class="field-label">Ringkasan Lokasi (Hero)</label>
            <input v-model="draft.wedding.locationSummary" type="text" class="field-input" />
          </div>
          <div>
            <label class="field-label">Hashtag Pernikahan</label>
            <input v-model="draft.wedding.hashtag" type="text" class="field-input" />
          </div>
          <div>
            <label class="field-label">Subjudul Hero</label>
            <input v-model="draft.wedding.heroSubtitle" type="text" class="field-input" />
          </div>
          <div>
            <label class="field-label">Tanda Tangan Keluarga (Closing)</label>
            <input v-model="draft.wedding.familiesSignature" type="text" class="field-input" />
          </div>
          <div class="sm:col-span-2">
            <label class="field-label">Kutipan Hero</label>
            <textarea v-model="draft.wedding.heroQuote" rows="2" class="field-input" />
          </div>
          <div>
            <label class="field-label">Sumber Ayat / Kutipan Suci</label>
            <input v-model="draft.wedding.sacredQuote.badge" type="text" class="field-input" />
          </div>
          <div>
            <label class="field-label">Refleksi Kutipan</label>
            <input v-model="draft.wedding.sacredQuote.reflection" type="text" class="field-input" />
          </div>
          <div class="sm:col-span-2">
            <label class="field-label">Teks Ayat / Kutipan Suci</label>
            <textarea v-model="draft.wedding.sacredQuote.text" rows="3" class="field-input" />
          </div>
          <div class="sm:col-span-2">
            <label class="field-label">Ucapan Terima Kasih (Closing)</label>
            <textarea v-model="draft.wedding.closingMessage" rows="2" class="field-input" />
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
        <div class="flex items-center justify-between">
          <h3 class="font-serif text-2xl font-medium text-brown-espresso">Daftar Acara</h3>
          <button type="button" class="btn-secondary" @click="addEvent">
            <Plus class="h-3.5 w-3.5" /> Tambah Acara
          </button>
        </div>

        <div class="mt-4 space-y-5">
          <div
            v-for="(ev, idx) in draft.events"
            :key="ev.id || idx"
            class="rounded-xl border border-champagne/30 bg-cream/40 p-4"
          >
            <div class="mb-3 flex items-center justify-between">
              <span class="text-xs font-semibold uppercase tracking-wider text-champagne-dark">
                Acara #{{ idx + 1 }}
              </span>
              <button
                v-if="draft.events.length > 1"
                type="button"
                class="text-xs text-rose-700 hover:underline"
                @click="draft.events.splice(idx, 1)"
              >
                Hapus
              </button>
            </div>
            <div class="grid gap-3 sm:grid-cols-2">
              <div>
                <label class="field-label">Kategori</label>
                <input v-model="ev.category" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">Nama Acara</label>
                <input v-model="ev.title" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">Label Tanggal</label>
                <input v-model="ev.dateLabel" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">Label Jam</label>
                <input v-model="ev.timeLabel" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">Mulai ISO (+07:00)</label>
                <input v-model="ev.startIso" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">Selesai ISO (+07:00)</label>
                <input v-model="ev.endIso" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">Nama Tempat / Venue</label>
                <input v-model="ev.venue" type="text" class="field-input" />
              </div>
              <div>
                <label class="field-label">Dress Code</label>
                <input v-model="ev.dressCode" type="text" class="field-input" />
              </div>
              <div class="sm:col-span-2">
                <label class="field-label">Alamat Lengkap</label>
                <input v-model="ev.address" type="text" class="field-input" />
              </div>
              <div class="sm:col-span-2">
                <label class="field-label">Link Google Maps</label>
                <input v-model="ev.mapsUrl" type="url" class="field-input" />
              </div>
              <div class="sm:col-span-2">
                <label class="field-label">Deskripsi Singkat</label>
                <textarea v-model="ev.description" rows="2" class="field-input" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 3: KISAH CINTA -->
    <div v-if="activeSubTab === 'story'" class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
      <div class="flex items-center justify-between">
        <h3 class="font-serif text-2xl font-medium text-brown-espresso">Babak Kisah Cinta</h3>
        <button type="button" class="btn-secondary" @click="addStory">
          <Plus class="h-3.5 w-3.5" /> Tambah Babak
        </button>
      </div>

      <div class="mt-4 space-y-4">
        <div
          v-for="(item, idx) in draft.loveStory"
          :key="idx"
          class="rounded-xl border border-champagne/30 bg-cream/40 p-4"
        >
          <div class="mb-3 flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wider text-champagne-dark">
              Chapter {{ item.chapter }}
            </span>
            <button
              v-if="draft.loveStory.length > 1"
              type="button"
              class="text-xs text-rose-700 hover:underline"
              @click="draft.loveStory.splice(idx, 1)"
            >
              Hapus
            </button>
          </div>
          <div class="grid gap-3 sm:grid-cols-3">
            <div>
              <label class="field-label">No. Babak</label>
              <input v-model="item.chapter" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Bulan / Tahun</label>
              <input v-model="item.year" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Lokasi</label>
              <input v-model="item.location" type="text" class="field-input" />
            </div>
            <div class="sm:col-span-2">
              <label class="field-label">Judul Cerita</label>
              <input v-model="item.title" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">URL / Path Foto</label>
              <input v-model="item.imageBase" type="text" class="field-input" />
            </div>
            <div class="sm:col-span-3">
              <label class="field-label">Isi Cerita</label>
              <textarea v-model="item.text" rows="2" class="field-input" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 4: GALERI, MUSIK & VIDEO -->
    <div v-if="activeSubTab === 'media'" class="space-y-6">
      <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
        <h3 class="font-serif text-2xl font-medium text-brown-espresso">Musik Latar &amp; Video Prewedding</h3>
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label class="field-label">Judul Lagu</label>
            <input v-model="draft.media.music.title" type="text" class="field-input" />
          </div>
          <div>
            <label class="field-label">URL / Path File Audio (.mp3)</label>
            <input v-model="draft.media.music.src" type="text" class="field-input" />
          </div>
          <div>
            <label class="field-label">Tipe Video</label>
            <select v-model="draft.media.video.type" class="field-input">
              <option value="file">File Video MP4</option>
              <option value="youtube">YouTube Embed</option>
            </select>
          </div>
          <div>
            <label class="field-label">Judul Video</label>
            <input v-model="draft.media.video.title" type="text" class="field-input" />
          </div>
          <div v-if="draft.media.video.type === 'youtube'">
            <label class="field-label">YouTube Video ID (mis. dQw4w9WgXcQ)</label>
            <input v-model="draft.media.video.youtubeId" type="text" class="field-input" />
          </div>
          <div v-else>
            <label class="field-label">URL / Path File Video (.mp4)</label>
            <input v-model="draft.media.video.src" type="text" class="field-input" />
          </div>
          <div>
            <label class="field-label">URL / Path Poster Video</label>
            <input v-model="draft.media.video.poster" type="text" class="field-input" />
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
        <div class="flex items-center justify-between">
          <h3 class="font-serif text-2xl font-medium text-brown-espresso">
            Foto Galeri ({{ draft.gallery.length }})
          </h3>
          <button type="button" class="btn-secondary" @click="addGalleryItem">
            <Plus class="h-3.5 w-3.5" /> Tambah Foto
          </button>
        </div>

        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div
            v-for="(item, idx) in draft.gallery"
            :key="item.id || idx"
            class="rounded-xl border border-champagne/30 bg-cream/40 p-4"
          >
            <div class="mb-2 flex items-center justify-between">
              <span class="text-xs font-semibold text-champagne-dark">Foto #{{ idx + 1 }}</span>
              <button
                v-if="draft.gallery.length > 1"
                type="button"
                class="text-xs text-rose-700 hover:underline"
                @click="draft.gallery.splice(idx, 1)"
              >
                Hapus
              </button>
            </div>
            <div class="space-y-2.5">
              <input v-model="item.title" type="text" placeholder="Judul foto" class="field-input" />
              <input v-model="item.caption" type="text" placeholder="Caption singkat" class="field-input" />
              <input v-model="item.imageBase" type="text" placeholder="URL / Path foto" class="field-input" />
              <div class="flex items-center gap-3">
                <select v-model="item.aspect" class="field-input">
                  <option value="portrait">Portrait (3:4)</option>
                  <option value="landscape">Landscape (4:3)</option>
                  <option value="wide">Wide (16:9)</option>
                </select>
                <img
                  :src="previewUrl(item.imageBase)"
                  alt=""
                  class="h-12 w-12 shrink-0 rounded-lg border border-champagne/30 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 5: TANDA KASIH & FITUR -->
    <div v-if="activeSubTab === 'gifts'" class="space-y-6">
      <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
        <div class="flex items-center justify-between">
          <h3 class="font-serif text-2xl font-medium text-brown-espresso">Rekening &amp; Tanda Kasih</h3>
          <button type="button" class="btn-secondary" @click="addBankAccount">
            <Plus class="h-3.5 w-3.5" /> Tambah Rekening
          </button>
        </div>

        <div class="mt-4 space-y-4">
          <div>
            <label class="field-label">Pengantar Tanda Kasih</label>
            <textarea v-model="draft.gifts.subtitle" rows="2" class="field-input" />
          </div>

          <div
            v-for="(acc, idx) in draft.gifts.accounts"
            :key="acc.id || idx"
            class="grid gap-3 rounded-xl border border-champagne/30 bg-cream/40 p-4 sm:grid-cols-2"
          >
            <div>
              <label class="field-label">Nama Bank / E-Wallet</label>
              <input v-model="acc.bankName" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Nomor Rekening</label>
              <input v-model="acc.accountNumber" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Atas Nama</label>
              <input v-model="acc.accountHolder" type="text" class="field-input" />
            </div>
            <div class="flex items-end gap-2">
              <div class="flex-1">
                <label class="field-label">Cabang</label>
                <input v-model="acc.branch" type="text" class="field-input" />
              </div>
              <button
                v-if="draft.gifts.accounts.length > 1"
                type="button"
                class="mb-1 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-700"
                @click="draft.gifts.accounts.splice(idx, 1)"
              >
                Hapus
              </button>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="field-label">URL / Path Gambar QRIS (Kosongkan jika tidak perlu)</label>
              <input v-model="draft.gifts.qrisImage" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Label QRIS</label>
              <input v-model="draft.gifts.qrisLabel" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">Penerima Kado Fisik</label>
              <input v-model="draft.gifts.shippingAddress.recipient" type="text" class="field-input" />
            </div>
            <div>
              <label class="field-label">No. HP Penerima</label>
              <input v-model="draft.gifts.shippingAddress.phone" type="text" class="field-input" />
            </div>
            <div class="sm:col-span-2">
              <label class="field-label">Alamat Pengiriman Kado</label>
              <textarea v-model="draft.gifts.shippingAddress.address" rows="2" class="field-input" />
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
        <h3 class="font-serif text-2xl font-medium text-brown-espresso">Pengaturan Fitur Publik</h3>
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <label
            v-for="toggle in featureToggles"
            :key="toggle.key"
            class="flex cursor-pointer items-center justify-between rounded-xl border border-champagne/30 bg-cream/40 px-4 py-3 text-xs"
          >
            <span class="font-medium text-brown-espresso">{{ toggle.label }}</span>
            <input
              v-model="draft.features[toggle.key]"
              type="checkbox"
              class="h-4 w-4 accent-champagne-dark"
            />
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { Save, RotateCcw, Plus } from 'lucide-vue-next'
import { getEditableConfigSnapshot } from '@/config/wedding'
import { isDirectImageSrc, normalizeImageUrl } from '@/utils/media'
import AnimatedButton from '@/components/ui/AnimatedButton.vue'

const props = defineProps({
  saving: {
    type: Boolean,
    default: false
  },
  configVersion: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['save', 'reset'])

const activeSubTab = ref('couple')
const draft = ref(getEditableConfigSnapshot())

watch(
  () => props.configVersion,
  () => {
    draft.value = getEditableConfigSnapshot()
  }
)

const subTabs = [
  { id: 'couple', label: 'Mempelai & Foto' },
  { id: 'events', label: 'Acara & Kutipan' },
  { id: 'story', label: 'Kisah Cinta' },
  { id: 'media', label: 'Galeri, Musik & Video' },
  { id: 'gifts', label: 'Tanda Kasih & Fitur' }
]

const featureToggles = [
  { key: 'enableMusic', label: 'Aktifkan Musik Latar' },
  { key: 'enableVideo', label: 'Tampilkan Section Video Prewedding' },
  { key: 'enableRsvp', label: 'Tampilkan Form RSVP' },
  { key: 'enableWishes', label: 'Tampilkan Ucapan & Doa' },
  { key: 'enableGift', label: 'Tampilkan Tanda Kasih / Rekening' },
  { key: 'enablePetals', label: 'Aktifkan Partikel Kelopak Bunga' },
  { key: 'requireTokenForRsvp', label: 'Wajibkan Token Khusus untuk RSVP' }
]

const previewUrl = (raw) => {
  if (!raw) return ''
  if (isDirectImageSrc(raw)) return normalizeImageUrl(raw)
  return `${raw}-800.webp`
}

const addEvent = () => {
  draft.value.events.push({
    id: `ev-${Date.now()}`,
    category: 'Special Moment',
    title: 'Acara Tambahan',
    dateLabel: draft.value.wedding.displayDate,
    timeLabel: '10.00 – 12.00 WIB',
    startIso: draft.value.wedding.dateIso,
    endIso: draft.value.wedding.dateIso,
    venue: 'Nama Lokasi',
    address: 'Alamat Lengkap',
    dressCode: 'Formal',
    mapsUrl: 'https://maps.google.com',
    description: ''
  })
}

const addStory = () => {
  const num = String(draft.value.loveStory.length + 1).padStart(2, '0')
  draft.value.loveStory.push({
    chapter: num,
    year: '2026',
    location: 'Jakarta',
    title: 'Babak Baru',
    text: 'Tuliskan cerita singkat di sini...',
    imageBase: '/images/gallery/gallery-1',
    alt: 'Love story moment'
  })
}

const addGalleryItem = () => {
  draft.value.gallery.push({
    id: `g-${Date.now()}`,
    imageBase: '/images/gallery/gallery-1',
    title: 'Momen Bahagia',
    caption: 'Keterangan foto',
    aspect: 'portrait',
    alt: 'Foto galeri pernikahan'
  })
}

const addBankAccount = () => {
  draft.value.gifts.accounts.push({
    id: `acc-${Date.now()}`,
    bankName: 'Bank Baru',
    accountNumber: '',
    accountHolder: '',
    branch: ''
  })
}

const saveAll = () => {
  emit('save', JSON.parse(JSON.stringify(draft.value)))
}

const confirmReset = () => {
  if (window.confirm('Kembalikan seluruh teks & media ke pengaturan awal default?')) {
    emit('reset')
  }
}
</script>

<style scoped>
.field-label {
  @apply mb-1 block text-[11px] font-medium uppercase tracking-[0.15em] text-brown-soft;
}
.field-input {
  @apply w-full rounded-xl border border-champagne/40 bg-cream/35 px-3.5 py-2 text-sm text-brown-espresso focus:border-champagne focus:bg-ivory focus:outline-none;
}
.btn-secondary {
  @apply inline-flex items-center gap-1.5 rounded-full border border-champagne/60 px-3.5 py-1.5 text-xs font-medium text-brown-espresso hover:bg-champagne hover:text-brown-charcoal;
}
</style>
