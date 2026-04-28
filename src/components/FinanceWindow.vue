<script setup>
const props = defineProps({
  finance: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'set-tax'])

const sectors = [
  { key: 'residential', label: 'Residencial', color: 'bg-lime-400' },
  { key: 'commercial', label: 'Comercial', color: 'bg-sky-400' },
  { key: 'industrial', label: 'Industrial', color: 'bg-amber-400' }
]

const expenseAreas = [
  { key: 'residential', label: 'Residencial' },
  { key: 'commercial', label: 'Comercial' },
  { key: 'industrial', label: 'Industrial' },
  { key: 'roads', label: 'Ruas' },
  { key: 'power', label: 'Energia' },
  { key: 'water', label: 'Água' },
  { key: 'services', label: 'Serviços' }
]
</script>

<template>
  <div class="absolute inset-0 z-40 flex items-center justify-center bg-stone-950/70 px-4 py-6 backdrop-blur-sm">
    <section class="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden border border-stone-700 bg-stone-900 shadow-2xl shadow-black/40">
      <header class="flex items-center justify-between border-b border-stone-700 bg-stone-950 px-5 py-4">
        <div>
          <p class="text-xs uppercase tracking-[0.35em] text-stone-400">Finanças</p>
          <h2 class="mt-1 text-2xl font-semibold text-stone-100">Gestão semanal da cidade</h2>
        </div>
        <button
          type="button"
          class="border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-stone-200 transition hover:border-stone-500"
          @click="emit('close')"
        >
          Fechar
        </button>
      </header>

      <div class="grid gap-5 overflow-y-auto p-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div class="grid gap-5">
          <section class="border border-stone-700 bg-stone-950 p-4">
            <div class="mb-4 flex items-center justify-between">
              <div>
                <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Fechamento</p>
                <p class="mt-1 text-lg font-semibold text-stone-100">Semana {{ finance.week }}</p>
              </div>
              <p class="text-sm text-stone-400">{{ finance.hoursRemaining }}h para o próximo fechamento</p>
            </div>

            <div class="grid gap-3 md:grid-cols-3">
              <article class="border border-emerald-700/40 bg-emerald-500/10 p-4">
                <p class="text-xs uppercase tracking-[0.2em] text-emerald-300">Entrada</p>
                <p class="mt-2 text-2xl font-bold text-emerald-200">${{ finance.weeklyRevenue }}</p>
              </article>
              <article class="border border-rose-700/40 bg-rose-500/10 p-4">
                <p class="text-xs uppercase tracking-[0.2em] text-rose-300">Saída</p>
                <p class="mt-2 text-2xl font-bold text-rose-200">${{ finance.weeklyExpenses }}</p>
              </article>
              <article class="border border-stone-700 bg-stone-900 p-4">
                <p class="text-xs uppercase tracking-[0.2em] text-stone-400">Saldo</p>
                <p class="mt-2 text-2xl font-bold" :class="finance.weeklyNet >= 0 ? 'text-emerald-300' : 'text-amber-300'">
                  {{ finance.weeklyNet >= 0 ? '+' : '-' }}${{ Math.abs(finance.weeklyNet) }}
                </p>
              </article>
            </div>
          </section>

          <section class="border border-stone-700 bg-stone-950 p-4">
            <div class="mb-4">
              <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Impostos por setor</p>
              <p class="mt-1 text-sm text-stone-500">Ajuste a alíquota semanal de arrecadação por área produtiva.</p>
            </div>

            <div class="grid gap-4">
              <article v-for="sector in sectors" :key="sector.key" class="border border-stone-700 bg-stone-900 p-4">
                <div class="mb-3 flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <span class="h-3 w-3 rounded-full" :class="sector.color"></span>
                    <p class="font-semibold text-stone-100">{{ sector.label }}</p>
                  </div>
                  <p class="text-lg font-bold text-stone-100">{{ finance.taxes[sector.key] }}%</p>
                </div>
                <input
                  :value="finance.taxes[sector.key]"
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  class="w-full accent-stone-100"
                  @input="emit('set-tax', sector.key, Number($event.target.value))"
                >
              </article>
            </div>
          </section>
        </div>

        <div class="grid gap-5">
          <section class="border border-stone-700 bg-stone-950 p-4">
            <div class="mb-4">
              <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Entrada por setor</p>
              <p class="mt-1 text-sm text-stone-500">Projeção semanal de arrecadação urbana.</p>
            </div>
            <div class="grid gap-3">
              <article v-for="sector in sectors" :key="`${sector.key}-income`" class="flex items-center justify-between border border-stone-700 bg-stone-900 px-4 py-3">
                <span class="text-stone-300">{{ sector.label }}</span>
                <strong class="text-emerald-300">${{ finance.revenueBySector[sector.key] }}</strong>
              </article>
            </div>
          </section>

          <section class="border border-stone-700 bg-stone-950 p-4">
            <div class="mb-4">
              <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Saída por área</p>
              <p class="mt-1 text-sm text-stone-500">Expectativa semanal de manutenção e operação.</p>
            </div>
            <div class="grid gap-3">
              <article v-for="area in expenseAreas" :key="area.key" class="flex items-center justify-between border border-stone-700 bg-stone-900 px-4 py-3">
                <span class="text-stone-300">{{ area.label }}</span>
                <strong class="text-rose-300">${{ finance.expenseByArea[area.key] }}</strong>
              </article>
            </div>
          </section>
        </div>
      </div>
    </section>
  </div>
</template>
