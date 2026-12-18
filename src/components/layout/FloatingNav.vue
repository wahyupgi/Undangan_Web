<template>
  <nav
    aria-label="Navigasi Undangan"
    class="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 transition-all duration-500 sm:bottom-6"
  >
    <ul
      ref="listEl"
      class="animate-luxury-enter relative flex items-center gap-1 rounded-full border border-champagne/35 bg-brown-charcoal/85 px-2 py-1.5 text-ivory shadow-editorial backdrop-blur-xl sm:gap-1.5 sm:px-3"
    >
      <!-- Liquid sliding champagne active pill -->
      <span
        v-if="pillStyle.width > 0"
        aria-hidden="true"
        class="pointer-events-none absolute bottom-1.5 top-1.5 rounded-full bg-champagne shadow-glow transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        :style="{
          left: `${pillStyle.left}px`,
          width: `${pillStyle.width}px`
        }"
      />

      <li v-for="(item, idx) in navItems" :key="item.id">
        <a
          :ref="(el) => setLinkRef(el, idx)"
          :href="`#${item.id}`"
          class="relative z-10 flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-medium tracking-wide transition-colors duration-300 sm:px-4"
          :class="
            activeSection === item.id
              ? pillStyle.width > 0
                ? 'text-brown-charcoal'
                : 'bg-champagne text-brown-charcoal shadow-glow'
              : 'text-ivory/80 hover:text-ivory'
          "
          :aria-current="activeSection === item.id ? 'page' : undefined"
          @click.prevent="navigate(item.id)"
        >
          <component :is="item.icon" class="h-3.5 w-3.5 shrink-0" />
          <span class="hidden xs:inline sm:inline">{{ item.label }}</span>
        </a>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { Home, Heart, CalendarHeart, Images, MailCheck } from 'lucide-vue-next'
import { useLenis } from '@/composables/useLenis'

const navItems = [
  { id: 'hero', label: 'Home', icon: Home },
  { id: 'couple', label: 'Couple', icon: Heart },
  { id: 'event', label: 'Event', icon: CalendarHeart },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'rsvp', label: 'RSVP', icon: MailCheck }
]

const activeSection = ref('hero')
const listEl = ref(null)
const linkRefs = ref([])
const pillStyle = ref({ left: 0, width: 0 })
const { scrollTo } = useLenis()
let observer = null

const setLinkRef = (el, idx) => {
  if (el) {
    linkRefs.value[idx] = el
  }
}

const syncPill = () => {
  const idx = navItems.findIndex((item) => item.id === activeSection.value)
  const target = linkRefs.value[idx]
  if (!target || !target.offsetWidth) return
  pillStyle.value = {
    left: target.offsetLeft,
    width: target.offsetWidth
  }
}

const navigate = (id) => {
  activeSection.value = id
  scrollTo(`#${id}`)
}

watch(activeSection, () => {
  nextTick(syncPill)
})

onMounted(() => {
  nextTick(syncPill)
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', syncPill, { passive: true })
  }

  const sections = navItems.map((item) => document.getElementById(item.id)).filter(Boolean)
  if (!sections.length || typeof IntersectionObserver === 'undefined') return

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          activeSection.value = entry.target.id
        }
      })
    },
    {
      rootMargin: '-38% 0px -48% 0px',
      threshold: 0.01
    }
  )

  sections.forEach((sec) => observer.observe(sec))
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', syncPill)
  }
  observer?.disconnect()
  observer = null
})
</script>
