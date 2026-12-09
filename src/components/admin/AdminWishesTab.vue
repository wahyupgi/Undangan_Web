<template>
  <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="font-serif text-2xl font-medium text-brown-espresso">
          Moderasi Ucapan &amp; Doa
        </h2>
        <p class="mt-0.5 text-xs text-brown-soft">
          Hanya ucapan berstatus <code>APPROVED</code> yang tampil di website publik.
        </p>
      </div>

      <select
        v-model="filter"
        class="rounded-xl border border-champagne/40 bg-cream/40 px-3 py-2 text-xs text-brown-espresso focus:outline-none"
      >
        <option value="ALL">Semua ({{ wishes.length }})</option>
        <option value="PENDING">Pending</option>
        <option value="APPROVED">Approved</option>
        <option value="REJECTED">Rejected</option>
      </select>
    </div>

    <div v-if="!filteredWishes.length" class="py-10 text-center text-xs text-brown-soft">
      Tidak ada ucapan untuk filter ini.
    </div>

    <div v-else class="mt-5 space-y-3">
      <article
        v-for="wish in filteredWishes"
        :key="wish.wish_id"
        class="rounded-xl border border-champagne/25 bg-cream/40 p-4"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <p class="font-medium text-brown-espresso">{{ wish.guest_name }}</p>
              <span
                class="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
                :class="badgeClass(wish.status)"
              >
                {{ wish.status }}
              </span>
            </div>
            <p class="mt-0.5 text-[11px] text-brown-soft">
              {{ formatRelativeJakartaTime(wish.created_at) }}
            </p>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              v-if="wish.status !== 'APPROVED'"
              type="button"
              class="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
              :disabled="updatingId === wish.wish_id"
              @click="$emit('update-status', wish.wish_id, 'APPROVED')"
            >
              <Check class="h-3.5 w-3.5" />
              <span>Setujui</span>
            </button>

            <button
              v-if="wish.status !== 'PENDING'"
              type="button"
              class="inline-flex items-center gap-1 rounded-lg border border-amber-400 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50"
              :disabled="updatingId === wish.wish_id"
              @click="$emit('update-status', wish.wish_id, 'PENDING')"
            >
              <Clock class="h-3.5 w-3.5" />
              <span>Pending</span>
            </button>

            <button
              v-if="wish.status !== 'REJECTED'"
              type="button"
              class="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              :disabled="updatingId === wish.wish_id"
              @click="$emit('update-status', wish.wish_id, 'REJECTED')"
            >
              <X class="h-3.5 w-3.5" />
              <span>Tolak</span>
            </button>
          </div>
        </div>

        <p class="mt-2.5 text-sm leading-relaxed text-brown-warm">
          {{ wish.message }}
        </p>
      </article>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Check, Clock, X } from 'lucide-vue-next'
import { formatRelativeJakartaTime } from '@/utils/formatters'

const props = defineProps({
  wishes: {
    type: Array,
    default: () => []
  },
  updatingId: {
    type: String,
    default: ''
  }
})

defineEmits(['update-status'])

const filter = ref('ALL')

const filteredWishes = computed(() => {
  if (filter.value === 'ALL') return props.wishes
  return props.wishes.filter((w) => w.status === filter.value)
})

const badgeClass = (status) => {
  if (status === 'APPROVED') return 'bg-emerald-100 text-emerald-800'
  if (status === 'REJECTED') return 'bg-rose-100 text-rose-800'
  return 'bg-amber-100 text-amber-800'
}
</script>
