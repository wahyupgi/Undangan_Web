import { reactive } from 'vue'

export const defaultWeddingConfig = {
  couple: {
    displayTitle: 'Wahyu & Evi',
    monogram: 'W&E',
    bride: {
      shortName: 'Evi',
      fullName: 'Evi Ayu Mertasari, S.Kep., Ns.',
      daughterOf: 'Putri dari',
      parents: 'Bpk. Kasiyo',
      origin: 'Kedawung, Sragen',
      address: 'Selorejo RT 26, Kedawung, Sragen',
      instagram: '',
      instagramUrl: '',
      bio: 'Wanita yang selalu ceria, penuh kasih sayang, ketulusan, dan kehangatan dalam merawat setiap langkah kehidupan.',
      imageBase: '/images/couple/bride'
    },
    groom: {
      shortName: 'Wahyu',
      fullName: 'Wahyu Ramadani, S.Kom.',
      sonOf: 'Putra dari',
      parents: 'Bpk. Sunarto',
      origin: 'Kedawung, Sragen',
      address: 'Mojodoyong RT 21, Kedawung, Sragen',
      instagram: '',
      instagramUrl: '',
      bio: 'Pria yang selalu optimis, penuh kasih sayang, tanggung jawab, dan kehangatan dalam membangun masa depan bersama.',
      imageBase: '/images/couple/groom'
    }
  },

  wedding: {
    dateIso: '2027-01-01T08:00:00+07:00',
    timezone: 'Asia/Jakarta',
    displayDate: 'Jumat, 1 Januari 2027',
    shortDate: '01 · 01 · 2027',
    locationSummary: 'Kedawung, Sragen',
    hashtag: '#WahyuEvi2027',
    heroSubtitle: 'Two Souls, One Timeless Promise',
    heroQuote:
      'Di antara jutaan detik yang berlalu, Tuhan menuntun langkah kita menuju satu janji yang tak lekang oleh waktu.',
    sacredQuote: {
      badge: 'Qs. Ar-Rum : 21',
      text: 'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan-pasangan dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.',
      reflection:
        'Semoga setiap langkah yang kami ayunkan setelah hari ini senantiasa dinaungi keberkahan, kesabaran, dan cinta yang meneduhkan.'
    },
    closingMessage:
      'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu bagi langkah awal perjalanan rumah tangga kami.',
    familiesSignature: 'Kel. Bpk. Sunarto & Kel. Bpk. Kasiyo'
  },

  events: [
    {
      id: 'akad',
      category: 'Sacred Ceremony',
      title: 'Akad Nikah',
      dateLabel: 'Jumat, 1 Januari 2027',
      timeLabel: '08.00 – 10.00 WIB',
      startIso: '2027-01-01T08:00:00+07:00',
      endIso: '2027-01-01T10:00:00+07:00',
      venue: 'Kediaman Mempelai Wanita',
      address: 'Selorejo RT 26, Kedawung, Kab. Sragen, Jawa Tengah',
      dressCode: 'Ivory, Champagne, atau Batik Formal',
      mapsUrl: 'https://maps.google.com/?q=Selorejo+Kedawung+Sragen',
      description:
        'Prosesi sakral pengucapan ijab kabul yang dihadiri keluarga inti serta sahabat terdekat.'
    },
    {
      id: 'resepsi',
      category: 'Wedding Reception',
      title: 'Resepsi Pernikahan',
      dateLabel: 'Jumat, 1 Januari 2027',
      timeLabel: '11.00 – 15.00 WIB',
      startIso: '2027-01-01T11:00:00+07:00',
      endIso: '2027-01-01T15:00:00+07:00',
      venue: 'Kediaman Mempelai Pria',
      address: 'Mojodoyong RT 21, Kedawung, Kab. Sragen, Jawa Tengah',
      dressCode: 'Batik Formal / Champagne & Espresso',
      mapsUrl: 'https://maps.google.com/?q=Mojodoyong+Kedawung+Sragen',
      description:
        'Jamuan ramah tamah hangat, lantunan doa restu, dan perayaan kebahagiaan bersama keluarga serta handai taulan.'
    }
  ],

  loveStory: [
    {
      chapter: '01',
      year: 'Momen Wisuda',
      location: 'Kampus Tercinta',
      title: 'Tumbuh Bersama Menjemput Gelar',
      text: 'Menyelesaikan pendidikan sarjana dan profesi bersama menjadi bukti bahwa setiap kerja keras terasa lebih ringan ketika ada seseorang yang selalu setia menyemangati.',
      imageBase: '/images/gallery/gallery-2',
      alt: 'Wahyu dan Evi tersenyum bahagia saat momen kelulusan'
    },
    {
      chapter: '02',
      year: 'Perjalanan Dieng',
      location: 'Dataran Tinggi Dieng',
      title: 'Menemukan Rumah dalam Diam',
      text: 'Di tengah sejuknya alam Dieng dan langkah perjalanan kami, kami belajar bahwa kebahagiaan sejati hadir pada tawa sederhana serta rasa nyaman saat bersama.',
      imageBase: '/images/gallery/gallery-4',
      alt: 'Wahyu dan Evi berfoto di taman hijau Dieng'
    },
    {
      chapter: '03',
      year: 'Fajar Bromo',
      location: 'Gunung Bromo, Jawa Timur',
      title: 'Menyaksikan Cahaya Pagi Bersama',
      text: 'Di bawah hangatnya sinar matahari pagi Bromo, tersimpan doa agar langkah kami berdua selalu diterangi keyakinan dan keteguhan hati.',
      imageBase: '/images/gallery/gallery-3',
      alt: 'Wahyu dan Evi berlatar pemandangan matahari terbit Gunung Bromo'
    },
    {
      chapter: '04',
      year: 'Januari 2027',
      location: 'Kedawung, Sragen',
      title: 'Janji Suci Selamanya',
      text: 'Kini tiba saatnya kami melangkah menuju pelaminan, mengikat janji suci di hadapan Tuhan, keluarga besar, dan Anda sekalian yang memberikan doa restu.',
      imageBase: '/images/gallery/gallery-1',
      alt: 'Potret prewedding Wahyu dan Evi dalam balutan busana Jawa maroon'
    }
  ],

  gallery: [
    {
      id: 'g1',
      imageBase: '/images/gallery/gallery-1',
      title: 'Prewedding Adat',
      caption: 'Elegansi busana maroon menuju hari bahagia',
      aspect: 'portrait',
      alt: 'Potret prewedding Wahyu dan Evi dalam balutan busana beskap dan kebaya maroon'
    },
    {
      id: 'g2',
      imageBase: '/images/gallery/gallery-2',
      title: 'Momen Kelulusan',
      caption: 'Senyum syukur melangkah bersama',
      aspect: 'portrait',
      alt: 'Wahyu dan Evi tersenyum bahagia pada acara kelulusan'
    },
    {
      id: 'g3',
      imageBase: '/images/gallery/gallery-3',
      title: 'Sunrise di Bromo',
      caption: 'Hangatnya fajar di atas lautan pegunungan',
      aspect: 'portrait',
      alt: 'Wahyu dan Evi berfoto di kawasan wisata Gunung Bromo saat matahari terbit'
    },
    {
      id: 'g4',
      imageBase: '/images/gallery/gallery-4',
      title: 'Taman Hijau Dieng',
      caption: 'Langkah santai di tengah sejuknya pepohonan',
      aspect: 'portrait',
      alt: 'Wahyu dan Evi di taman rindang kawasan Dieng'
    },
    {
      id: 'g5',
      imageBase: '/images/gallery/gallery-5',
      title: 'Kawah Dieng',
      caption: 'Keceriaan di antara kabut dataran tinggi',
      aspect: 'portrait',
      alt: 'Selfie ceria Wahyu dan Evi di kawasan Kawah Dieng'
    },
    {
      id: 'g6',
      imageBase: '/images/gallery/gallery-6',
      title: 'Pesona Labuan Bajo',
      caption: 'Menikmati birunya laut dan langit cerah',
      aspect: 'portrait',
      alt: 'Wahyu dan Evi berfoto di tepi pantai berlatar teluk Labuan Bajo'
    },
    {
      id: 'g7',
      imageBase: '/images/gallery/gallery-7',
      title: 'Kincir Angin & Tulip',
      caption: 'Kenangan manis di tepi kanal bergaya Belanda',
      aspect: 'portrait',
      alt: 'Wahyu dan Evi berfoto di depan kincir angin dan bunga tulip'
    },
    {
      id: 'g8',
      imageBase: '/images/gallery/gallery-8',
      title: 'Bunga Kebahagiaan',
      caption: 'Setiap perjuangan berbuah senyum terindah',
      aspect: 'portrait',
      alt: 'Potret kelulusan Evi bersama buket bunga'
    }
  ],

  media: {
    coverImageBase: '/images/couple/cover',
    heroImageBase: '/images/couple/hero',
    closingImageBase: '/images/couple/closing',
    music: {
      src: '/music/wedding-theme.mp3',
      title: 'Eternal Ivory (Instrumental)',
      artist: 'Wahyu & Evi Soundtrack',
      defaultVolume: 0.55
    },
    video: {
      type: 'file', // 'file' atau 'youtube'
      src: '/videos/prewedding.mp4',
      youtubeId: '',
      poster: '/images/couple/closing-1600.webp',
      title: 'The Prewedding Film — Wahyu & Evi',
      durationLabel: '00:10'
    }
  },

  gifts: {
    subtitle:
      'Kehadiran serta doa restu Anda merupakan hadiah terindah bagi kami. Namun apabila Anda ingin mengirimkan tanda kasih secara digital atau fisik, dapat melalui detail berikut:',
    accounts: [
      {
        id: 'bca',
        bankName: 'Bank Central Asia (BCA)',
        accountNumber: '5271948201',
        accountHolder: 'Wahyu Ramadani',
        branch: 'KCP Sragen'
      },
      {
        id: 'mandiri',
        bankName: 'Bank Mandiri',
        accountNumber: '1240009812734',
        accountHolder: 'Evi Ayu Mertasari',
        branch: 'KC Sragen'
      }
    ],
    qrisImage: '/images/decorations/gift-qr.svg',
    qrisLabel: 'Scan QRIS Wedding Gift — Wahyu & Evi',
    shippingAddress: {
      recipient: 'Wahyu & Evi',
      phone: '+62 812-0000-2027',
      address: 'Mojodoyong RT 21, Kedawung, Kab. Sragen, Jawa Tengah'
    }
  },

  theme: {
    palette: {
      ivory: '#FAF6F0',
      cream: '#F2E9DC',
      champagne: '#C9A86A',
      softBrown: '#6F5846',
      espresso: '#2B211A',
      charcoal: '#1C1510'
    },
    fonts: {
      display: 'Cormorant Garamond',
      script: 'Pinyon Script',
      body: 'Plus Jakarta Sans'
    }
  },

  animations: {
    petalCountDesktop: 18,
    petalCountMobile: 8,
    enableKenBurns: true,
    enableSmoothScroll: true
  },

  features: {
    enableMusic: true,
    enableVideo: true,
    enableGift: true,
    enableWishes: true,
    enableRsvp: true,
    enablePetals: true,
    requireTokenForRsvp: false
  },

  fallbackWishes: [
    {
      wish_id: 'DEMO-1',
      guest_name: 'Keluarga Besar Bpk. Sunarto & Bpk. Kasiyo',
      message:
        'Selamat menempuh hidup baru Wahyu dan Evi. Semoga rumah tangga kalian senantiasa dipenuhi keberkahan, ketenteraman, dan cinta yang bertumbuh setiap hari.',
      created_at: '2026-12-01T10:15:00+07:00'
    },
    {
      wish_id: 'DEMO-2',
      guest_name: 'Nadia & Bagas',
      message:
        'Akhirnya hari yang dinanti tiba! Turut berbahagia melihat perjalanan indah kalian berdua hingga ke pelaminan. Semoga lancar sampai hari H!',
      created_at: '2026-12-03T19:40:00+07:00'
    },
    {
      wish_id: 'DEMO-3',
      guest_name: 'Dr. Suryo Wibowo',
      message:
        'Barakallahu lakuma wa baraka alaikuma. Semoga menjadi keluarga sakinah, mawaddah, warahmah hingga akhir hayat.',
      created_at: '2026-12-05T08:20:00+07:00'
    }
  ]
}

export const EDITABLE_CONFIG_KEYS = [
  'couple',
  'wedding',
  'events',
  'loveStory',
  'gallery',
  'media',
  'gifts',
  'features'
]

function cloneDeep(value) {
  return JSON.parse(JSON.stringify(value))
}

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val)
}

function mergeIntoTarget(target, source) {
  Object.keys(source).forEach((key) => {
    const srcVal = source[key]
    if (Array.isArray(srcVal)) {
      target[key] = cloneDeep(srcVal)
    } else if (isPlainObject(srcVal) && isPlainObject(target[key])) {
      mergeIntoTarget(target[key], srcVal)
    } else if (srcVal !== undefined) {
      target[key] = srcVal
    }
  })
}

export const weddingConfig = reactive(cloneDeep(defaultWeddingConfig))

export function applyWeddingConfigOverride(overrides) {
  if (!isPlainObject(overrides)) return

  EDITABLE_CONFIG_KEYS.forEach((sectionKey) => {
    const incoming = overrides[sectionKey]
    if (incoming === undefined) return

    if (Array.isArray(incoming)) {
      weddingConfig[sectionKey] = cloneDeep(incoming)
    } else if (isPlainObject(incoming) && isPlainObject(weddingConfig[sectionKey])) {
      mergeIntoTarget(weddingConfig[sectionKey], incoming)
    }
  })

  if (typeof document !== 'undefined' && weddingConfig.couple?.displayTitle) {
    document.title = `The Wedding of ${weddingConfig.couple.displayTitle} — ${weddingConfig.wedding.displayDate}`
  }
}

export function resetWeddingConfigToDefault() {
  const fresh = cloneDeep(defaultWeddingConfig)
  EDITABLE_CONFIG_KEYS.forEach((key) => {
    weddingConfig[key] = fresh[key]
  })
  if (typeof document !== 'undefined') {
    document.title = `The Wedding of ${weddingConfig.couple.displayTitle} — ${weddingConfig.wedding.displayDate}`
  }
}

export function getEditableConfigSnapshot() {
  const snapshot = {}
  EDITABLE_CONFIG_KEYS.forEach((key) => {
    snapshot[key] = cloneDeep(weddingConfig[key])
  })
  return snapshot
}
