<template>
  <nav
    aria-label="Navigasi Undangan"
    class="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 transition-all duration-500 sm:bottom-6"
  >
    <ul
      class="animate-luxury-enter flex items-center gap-1 rounded-full border border-champagne/35 bg-brown-charcoal/85 px-2 py-1.5 text-ivory shadow-editorial backdrop-blur-xl sm:gap-1.5 sm:px-3"
    >
      <li v-for="item in navItems" :key="item.id">
        <a
          :href="`#${item.id}`"
          class="relative flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-medium tracking-wide transition-all duration-300 sm:px-4"
          :class="
            activeSection === item.id
              ? 'bg-champagne text-brown-charcoal shadow-glow'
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
import { ref, onMounted, onUnmounted } from 'vue'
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
const { scrollTo } = useLenis()
let observer = null

const navigate = (id) => {
  activeSection.value = id
  scrollTo(`#${id}`)
}

onMounted(() => {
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
  observer?.disconnect()
  observer = null
})
</script>
