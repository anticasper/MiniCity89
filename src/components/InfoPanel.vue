<script setup>
import { computed } from 'vue'

const props = defineProps({
  alerts: {
    type: Array,
    required: true
  },
  clock: {
    type: Object,
    required: true
  },
  history: {
    type: Array,
    required: true
  },
  hoverDetails: {
    type: Object,
    default: null
  },
  stats: {
    type: Object,
    required: true
  }
})

const powerRatio = computed(() => {
  if (!props.stats.powerCapacity) {
    return 0
  }

  return Math.min(100, Math.round((props.stats.powerUsage / props.stats.powerCapacity) * 100))
})

const waterRatio = computed(() => {
  if (!props.stats.waterCapacity) {
    return 0
  }

  return Math.min(100, Math.round((props.stats.waterUsage / props.stats.waterCapacity) * 100))
})

const trafficRatio = computed(() => {
  if (!props.stats.trafficCapacity) {
    return 0
  }

  return Math.min(100, Math.round((props.stats.trafficLoad / props.stats.trafficCapacity) * 100))
})

const garbageRatio = computed(() => {
  if (!props.stats.garbageCapacity) {
    return 0
  }

  return Math.min(100, Math.round((props.stats.garbageUsage / props.stats.garbageCapacity) * 100))
})

const educationRatio = computed(() => {
  if (!props.stats.educationCapacity) {
    return 0
  }

  return Math.min(100, Math.round((props.stats.educationUsage / props.stats.educationCapacity) * 100))
})

const healthRatio = computed(() => {
  if (!props.stats.healthCapacity) {
    return 0
  }

  return Math.min(100, Math.round((props.stats.healthUsage / props.stats.healthCapacity) * 100))
})

const securityRatio = computed(() => {
  if (!props.stats.securityCapacity) {
    return 0
  }

  return Math.min(100, Math.round((props.stats.securityUsage / props.stats.securityCapacity) * 100))
})

const fireRatio = computed(() => {
  if (!props.stats.fireCapacity) {
    return 0
  }

  return Math.min(100, Math.round((props.stats.fireUsage / props.stats.fireCapacity) * 100))
})

const pollutionRatio = computed(() => Math.min(100, Math.round(props.stats.pollutionAverage || 0)))
const landValueRatio = computed(() => Math.min(100, Math.round(props.stats.landValueAverage || 0)))
const decayRatio = computed(() => {
  const total = props.stats.areaTiers.popular + props.stats.areaTiers.consolidado + props.stats.areaTiers.nobre

  if (!total) {
    return 0
  }

  return Math.min(100, Math.round((props.stats.decayingZones / total) * 100))
})

const demandCards = computed(() => [
  { key: 'residential', label: 'Residencial', color: 'from-lime-400 to-green-500' },
  { key: 'commercial', label: 'Comercial', color: 'from-sky-400 to-blue-500' },
  { key: 'industrial', label: 'Industrial', color: 'from-amber-400 to-yellow-500' }
])

const trendCards = computed(() => [
  {
    key: 'population',
    label: 'Populacao',
    color: 'from-lime-400 to-emerald-500',
    valueLabel: String(props.stats.population)
  },
  {
    key: 'money',
    label: 'Caixa',
    color: 'from-emerald-300 to-teal-500',
    valueLabel: `$${props.stats.money}`
  },
  {
    key: 'jobs',
    label: 'Empregos',
    color: 'from-sky-300 to-blue-500',
    valueLabel: String(props.stats.jobs)
  }
])

function trendBars(key) {
  const values = props.history.map((entry) => entry[key])
  const maxValue = Math.max(...values, 1)

  return props.history.map((entry) => ({
    id: `${key}-${entry.id}`,
    label: entry.label,
    height: `${Math.max(8, Math.round((entry[key] / maxValue) * 100))}%`
  }))
}

function alertClasses(level) {
  return {
    critical: 'border-rose-500/40 bg-rose-500/10 text-rose-200',
    warning: 'border-amber-500/40 bg-amber-500/10 text-amber-200',
    info: 'border-sky-500/40 bg-sky-500/10 text-sky-200'
  }[level]
}
</script>

<template>
  <aside class="h-full overflow-y-auto rounded-md border border-stone-700 bg-stone-900 p-4 shadow-2xl shadow-black/30">
    <div class="mb-4">
      <p class="text-xs uppercase tracking-[0.35em] text-stone-400">Painel</p>
      <h2 class="mt-1 text-xl font-semibold text-stone-100">Dashboard urbano</h2>
    </div>

    <div class="grid gap-3">
      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Calendario urbano</p>
        <div class="mt-3 flex items-end justify-between gap-3">
          <div>
            <p class="text-3xl font-bold text-stone-100">{{ clock.hourLabel }}</p>
            <p class="mt-1 text-sm text-stone-400">{{ clock.dateLabel }}</p>
          </div>
          <div class="rounded-md bg-stone-800 px-3 py-2 text-right">
            <p class="text-xs uppercase tracking-[0.2em] text-stone-400">Ciclo</p>
            <p class="text-sm font-semibold text-stone-100">Hora {{ clock.hour }}</p>
          </div>
        </div>
      </section>

      <section v-if="alerts.length" class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <p class="mb-3 text-xs uppercase tracking-[0.28em] text-stone-400">Alertas</p>
        <div class="grid gap-2">
          <article
            v-for="(alert, index) in alerts"
            :key="`${alert.level}-${index}`"
            class="rounded-md border px-3 py-2 text-sm"
            :class="alertClasses(alert.level)"
          >
            {{ alert.text }}
          </article>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="flex items-end justify-between gap-3">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Cidade</p>
            <p class="mt-2 text-3xl font-bold text-stone-100">{{ stats.population }}</p>
            <p class="text-sm text-stone-400">moradores</p>
          </div>
          <div class="text-right">
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Caixa</p>
            <p class="mt-2 text-2xl font-bold text-emerald-300">${{ stats.money }}</p>
            <p class="text-sm text-stone-400">{{ stats.jobs }} empregos</p>
          </div>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Tendencias</p>
          <p class="text-xs text-stone-500">Ultimas {{ history.length }} leituras</p>
        </div>
        <div class="grid gap-4">
          <article v-for="card in trendCards" :key="card.key">
            <div class="mb-2 flex items-center justify-between text-sm">
              <span class="text-stone-300">{{ card.label }}</span>
              <span class="font-semibold text-stone-100">{{ card.valueLabel }}</span>
            </div>
            <div class="flex h-20 items-end gap-1 rounded-md border border-stone-800 bg-stone-900 px-2 py-2">
              <div
                v-for="bar in trendBars(card.key)"
                :key="bar.id"
                class="group relative flex-1 rounded-sm bg-gradient-to-t"
                :class="card.color"
                :style="{ height: bar.height }"
                :title="bar.label"
              >
                <span class="pointer-events-none absolute inset-x-0 -top-5 hidden rounded bg-stone-800 px-1 py-0.5 text-[10px] text-stone-100 group-hover:block">
                  {{ bar.label }}
                </span>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Demanda R C I</p>
        <div class="mt-3 grid gap-3">
          <article v-for="card in demandCards" :key="card.key">
            <div class="mb-1 flex items-center justify-between text-sm">
              <span class="text-stone-300">{{ card.label }}</span>
              <span class="font-semibold text-stone-100">{{ stats.demand[card.key] }}%</span>
            </div>
            <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
              <div class="h-full rounded-full bg-gradient-to-r" :class="card.color" :style="{ width: `${stats.demand[card.key]}%` }"></div>
            </div>
          </article>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Rede eletrica</p>
            <p class="mt-1 text-xl font-bold text-stone-100">{{ stats.powerUsage }} / {{ stats.powerCapacity }}</p>
          </div>
          <p class="rounded-md bg-rose-500/15 px-3 py-1 text-sm font-semibold text-rose-300">{{ powerRatio }}%</p>
        </div>
        <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
          <div class="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500" :style="{ width: `${powerRatio}%` }"></div>
        </div>
        <div class="mt-3 flex items-center justify-between text-sm text-stone-400">
          <span>Predios energizados</span>
          <span>{{ stats.poweredBuildings }}</span>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Rede de agua</p>
            <p class="mt-1 text-xl font-bold text-stone-100">{{ stats.waterUsage }} / {{ stats.waterCapacity }}</p>
          </div>
          <p class="rounded-md bg-cyan-500/15 px-3 py-1 text-sm font-semibold text-cyan-300">{{ waterRatio }}%</p>
        </div>
        <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
          <div class="h-full rounded-full bg-gradient-to-r from-cyan-300 to-sky-500" :style="{ width: `${waterRatio}%` }"></div>
        </div>
        <div class="mt-3 flex items-center justify-between text-sm text-stone-400">
          <span>Predios abastecidos</span>
          <span>{{ stats.wateredBuildings }}</span>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Transito</p>
            <p class="mt-1 text-xl font-bold text-stone-100">{{ stats.trafficLoad }} / {{ stats.trafficCapacity }}</p>
          </div>
          <p class="rounded-md bg-orange-500/15 px-3 py-1 text-sm font-semibold text-orange-300">{{ trafficRatio }}%</p>
        </div>
        <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
          <div class="h-full rounded-full bg-gradient-to-r from-amber-300 to-orange-500" :style="{ width: `${trafficRatio}%` }"></div>
        </div>
        <div class="mt-3 flex items-center justify-between text-sm text-stone-400">
          <span>Ruas congestionadas</span>
          <span>{{ stats.congestedRoads }}</span>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Lixo</p>
            <p class="mt-1 text-xl font-bold text-stone-100">{{ stats.garbageUsage }} / {{ stats.garbageCapacity }}</p>
          </div>
          <p class="rounded-md bg-amber-500/15 px-3 py-1 text-sm font-semibold text-amber-300">{{ garbageRatio }}%</p>
        </div>
        <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
          <div class="h-full rounded-full bg-gradient-to-r from-lime-300 to-amber-500" :style="{ width: `${garbageRatio}%` }"></div>
        </div>
        <div class="mt-3 flex items-center justify-between text-sm text-stone-400">
          <span>Zonas atendidas</span>
          <span>{{ stats.garbageServedBuildings }}</span>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Educacao</p>
            <p class="mt-1 text-xl font-bold text-stone-100">{{ stats.educationUsage }} / {{ stats.educationCapacity }}</p>
          </div>
          <p class="rounded-md bg-violet-500/15 px-3 py-1 text-sm font-semibold text-violet-300">{{ educationRatio }}%</p>
        </div>
        <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
          <div class="h-full rounded-full bg-gradient-to-r from-fuchsia-300 to-violet-500" :style="{ width: `${educationRatio}%` }"></div>
        </div>
        <div class="mt-3 flex items-center justify-between text-sm text-stone-400">
          <span>Zonas educadas</span>
          <span>{{ stats.educatedBuildings }}</span>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Saude</p>
            <p class="mt-1 text-xl font-bold text-stone-100">{{ stats.healthUsage }} / {{ stats.healthCapacity }}</p>
          </div>
          <p class="rounded-md bg-rose-500/15 px-3 py-1 text-sm font-semibold text-rose-300">{{ healthRatio }}%</p>
        </div>
        <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
          <div class="h-full rounded-full bg-gradient-to-r from-pink-300 to-rose-500" :style="{ width: `${healthRatio}%` }"></div>
        </div>
        <div class="mt-3 flex items-center justify-between text-sm text-stone-400">
          <span>Zonas atendidas</span>
          <span>{{ stats.healthyBuildings }}</span>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Seguranca</p>
            <p class="mt-1 text-xl font-bold text-stone-100">{{ stats.securityUsage }} / {{ stats.securityCapacity }}</p>
          </div>
          <p class="rounded-md bg-indigo-500/15 px-3 py-1 text-sm font-semibold text-indigo-300">{{ securityRatio }}%</p>
        </div>
        <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
          <div class="h-full rounded-full bg-gradient-to-r from-sky-300 to-indigo-500" :style="{ width: `${securityRatio}%` }"></div>
        </div>
        <div class="mt-3 flex items-center justify-between text-sm text-stone-400">
          <span>Zonas protegidas</span>
          <span>{{ stats.securedBuildings }}</span>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Bombeiros</p>
            <p class="mt-1 text-xl font-bold text-stone-100">{{ stats.fireUsage }} / {{ stats.fireCapacity }}</p>
          </div>
          <p class="rounded-md bg-orange-500/15 px-3 py-1 text-sm font-semibold text-orange-300">{{ fireRatio }}%</p>
        </div>
        <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
          <div class="h-full rounded-full bg-gradient-to-r from-amber-300 to-orange-500" :style="{ width: `${fireRatio}%` }"></div>
        </div>
        <div class="mt-3 flex items-center justify-between text-sm text-stone-400">
          <span>Zonas protegidas</span>
          <span>{{ stats.fireProtectedBuildings }}</span>
        </div>
        <div class="mt-1 flex items-center justify-between text-sm text-stone-400">
          <span>Incendios ativos</span>
          <span>{{ stats.activeFires }}</span>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Poluicao</p>
            <p class="mt-1 text-xl font-bold text-stone-100">{{ stats.pollutionAverage }}</p>
          </div>
          <p class="rounded-md bg-rose-500/15 px-3 py-1 text-sm font-semibold text-rose-300">{{ pollutionRatio }}%</p>
        </div>
        <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
          <div class="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-600" :style="{ width: `${pollutionRatio}%` }"></div>
        </div>
        <div class="mt-3 flex items-center justify-between text-sm text-stone-400">
          <span>Zonas criticas</span>
          <span>{{ stats.pollutedZones }}</span>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Valor do terreno</p>
            <p class="mt-1 text-xl font-bold text-stone-100">{{ stats.landValueAverage }}</p>
          </div>
          <p class="rounded-md bg-emerald-500/15 px-3 py-1 text-sm font-semibold text-emerald-300">{{ landValueRatio }}%</p>
        </div>
        <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
          <div class="h-full rounded-full bg-gradient-to-r from-lime-300 to-emerald-500" :style="{ width: `${landValueRatio}%` }"></div>
        </div>
        <div class="mt-3 flex items-center justify-between text-sm text-stone-400">
          <span>Zonas valorizadas</span>
          <span>{{ stats.premiumZones }}</span>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Decadencia urbana</p>
            <p class="mt-1 text-xl font-bold text-stone-100">{{ stats.decayingZones }}</p>
          </div>
          <p class="rounded-md bg-amber-500/15 px-3 py-1 text-sm font-semibold text-amber-300">{{ decayRatio }}%</p>
        </div>
        <div class="h-3 overflow-hidden rounded-sm bg-stone-800">
          <div class="h-full rounded-full bg-gradient-to-r from-amber-300 to-rose-500" :style="{ width: `${decayRatio}%` }"></div>
        </div>
        <div class="mt-3 flex items-center justify-between text-sm text-stone-400">
          <span>Abandonadas</span>
          <span>{{ stats.abandonedZones }}</span>
        </div>
        <div class="mt-1 flex items-center justify-between text-sm text-stone-400">
          <span>Areas nobres</span>
          <span>{{ stats.areaTiers.nobre }}</span>
        </div>
      </section>

      <section class="rounded-md border border-stone-700 bg-stone-950 p-4">
        <div class="mb-3 flex items-center justify-between">
          <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Inspecao do tile</p>
          <p class="text-xs text-stone-500" v-if="hoverDetails">
            <span v-if="hoverDetails.pinned">Fixado</span>
            <span v-else>Hover</span>
            ({{ hoverDetails.row + 1 }}, {{ hoverDetails.col + 1 }})
          </p>
        </div>

        <div v-if="hoverDetails" class="grid gap-2 text-sm text-stone-300">
          <div class="flex items-center justify-between">
            <span>Terreno</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.terrain }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Zona</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.zone }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Desenvolvimento</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.development }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Zoneamento</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.plannedDensity }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Densidade</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.density }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Moradores</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.residents }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Rua</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.road ? hoverDetails.roadType : 'Nao' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Energia</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.powered ? 'Ativa' : 'Nao' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Agua</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.watered ? 'Ativa' : 'Nao' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Servico</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.service || 'Nenhum' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Area</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.areaTier }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Poluicao</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.pollution }}%</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Valor do terreno</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.landValue }}%</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Lixo</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.garbageServed ? 'Coletado' : 'Nao' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Educacao</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.educationServed ? 'Atendida' : 'Nao' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Saude</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.healthServed ? 'Atendida' : 'Nao' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Seguranca</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.securityServed ? 'Atendida' : 'Nao' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Bombeiros</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.fireServed ? 'Atendida' : 'Nao' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Risco de incendio</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.fireRisk }}%</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Decadencia</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.decay }}%</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Abandono</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.abandoned ? 'Sim' : 'Nao' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Incendio</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.onFire > 0 ? 'Ativo' : 'Nao' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Transito</span>
            <span class="font-semibold text-stone-100">{{ hoverDetails.traffic }}%</span>
          </div>
          <div class="rounded-md border px-3 py-2 text-sm" :class="hoverDetails.preview.valid ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200' : 'border-rose-500/40 bg-rose-500/10 text-rose-200'">
            {{ hoverDetails.preview.reason }}
          </div>
          <div v-if="hoverDetails.issues.length" class="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
            {{ hoverDetails.issues.join(' | ') }}
          </div>
        </div>

        <p v-else class="text-sm text-stone-400">Passe o mouse sobre um tile ou use a ferramenta de inspecao para fixar detalhes.</p>
      </section>
    </div>
  </aside>
</template>
