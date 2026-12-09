<template>
  <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="font-serif text-2xl font-medium text-brown-espresso">
          Rekap Kehadiran (RSVP)
        </h2>
        <p class="mt-0.5 text-xs text-brown-soft">
          Total {{ rsvps.length }} konfirmasi · {{ totalPax }} perkiraan tamu hadir
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
          v-model="filter"
          class="rounded-xl border border-champagne/40 bg-cream/40 px-3 py-2 text-xs text-brown-espresso focus:outline-none"
        >
          <option value="ALL">Semua Status</option>
          <option value="ATTENDING">Hadir</option>
          <option value="NOT_ATTENDING">Berhalangan</option>
        </select>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl border border-champagne/60 px-3.5 py-2 text-xs font-medium text-brown-espresso hover:bg-champagne hover:text-brown-charcoal"
          :disabled="!rsvps.length"
          @click="exportCsv"
        >
          <Download class="h-3.5 w-3.5" />
          <span>Unduh CSV</span>
        </button>
      </div>
    </div>

    <div v-if="!filteredRsvps.length" class="py-10 text-center text-xs text-brown-soft">
      Belum ada data RSVP untuk filter ini.
    </div>

    <div v-else class="mt-5 overflow-x-auto">
      <table class="w-full min-w-[540px] text-left text-xs">
        <thead>
          <tr class="border-b border-champagne/30 text-[11px] uppercase tracking-wider text-brown-soft">
            <th class="pb-3 pr-4">Nama Tamu</th>
            <th class="pb-3 pr-4">Status</th>
            <th class="pb-3 pr-4">Jumlah</th>
            <th class="pb-3">Diperbarui</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-champagne/20">
          <tr v-for="row in filteredRsvps" :key="row.rsvp_id">
            <td class="py-3 pr-4 font-medium text-brown-espresso">
              {{ row.guest_name }}
              <span v-if="String(row.guest_id).startsWith('PUBLIC-')" class="ml-1 text-[10px] text-brown-soft">
                (Publik)
              </span>
            </td>
            <td class="py-3 pr-4">
              <span
                class="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                :class="
                  row.attendance_status === 'ATTENDING'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                "
              >
                {{ row.attendance_status === 'ATTENDING' ? 'Hadir' : 'Berhalangan' }}
              </span>
            </td>
            <td class="py-3 pr-4 text-brown-warm">
              {{ row.attendance_status === 'ATTENDING' ? `${row.guest_count} org` : '—' }}
            </td>
            <td class="py-3 text-brown-soft">
              {{ formatRelativeJakartaTime(row.updated_at || row.created_at) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Download } from 'lucide-vue-next'
import { formatRelativeJakartaTime } from '@/utils/formatters'

const props = defineProps({
  rsvps: {
    type: Array,
    default: () => []
  }
})

const filter = ref('ALL')

const filteredRsvps = computed(() => {
  if (filter.value === 'ALL') return props.rsvps
  return props.rsvps.filter((r) => r.attendance_status === filter.value)
})

const totalPax = computed(() =>
  props.rsvps.reduce(
    (sum, r) => sum + (r.attendance_status === 'ATTENDING' ? Number(r.guest_count || 0) : 0),
    0
  )
)

const exportCsv = () => {
  const headers = ['rsvp_id', 'guest_id', 'guest_name', 'attendance_status', 'guest_count', 'updated_at']
  const lines = [headers.join(',')]
  props.rsvps.forEach((row) => {
    const line = headers
      .map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`)
      .join(',')
    lines.push(line)
  })
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'rekap-rsvp-undangan.csv'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
</script>
