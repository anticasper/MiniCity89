<script setup>
import { computed } from 'vue'

const props = defineProps({
  layerModes: { type: Array, required: true },
  layerVisibility: { type: Object, required: true },
  overlayModes: { type: Array, required: true },
  selectedLayer: { type: String, required: true },
  selectedOverlay: { type: String, required: true },
  selectedSpeed: { type: String, required: true },
  selectedTool: { type: String, required: true },
  speedModes: { type: Array, required: true },
  tools: { type: Array, required: true }
})

const emit = defineEmits([
  'select-tool',
  'select-layer',
  'select-overlay',
  'select-speed',
  'regenerate-map',
  'toggle-layer-visibility'
])

const toolGroups = [
  { id: 'terrain', label: 'Terreno', toolIds: ['terrain-water', 'terrain-land'] },
  { id: 'residential', label: 'Residencial', toolIds: ['residential-low', 'residential-medium', 'residential-high', 'residential-vertical'] },
  { id: 'commercial', label: 'Comercial', toolIds: ['commercial-low', 'commercial-medium', 'commercial-high', 'commercial-vertical'] },
  { id: 'industrial', label: 'Industrial', toolIds: ['industrial-low', 'industrial-medium', 'industrial-high', 'industrial-vertical'] },
  { id: 'mobility', label: 'Mobilidade', toolIds: ['road', 'avenue'] },
  { id: 'power', label: 'Energia', toolIds: ['pole', 'line', 'hydro'] },
  { id: 'water', label: 'Água', toolIds: ['pump', 'pipe'] },
  { id: 'sanitation', label: 'Lixo', toolIds: ['landfill-1', 'landfill-2', 'landfill-3', 'landfill-4'] },
  { id: 'education', label: 'Educação', toolIds: ['school-1', 'school-2', 'school-3', 'school-4'] },
  { id: 'health', label: 'Saúde', toolIds: ['clinic-1', 'clinic-2', 'clinic-3', 'clinic-4'] },
  { id: 'security', label: 'Segurança', toolIds: ['police-1', 'police-2', 'police-3', 'police-4'] },
  { id: 'fire', label: 'Bombeiros', toolIds: ['fire-1', 'fire-2', 'fire-3', 'fire-4'] },
  { id: 'actions', label: 'Ações', toolIds: ['inspect', 'bulldoze'] }
]

const groupedTools = computed(() =>
  toolGroups.map((group) => ({
    ...group,
    tools: group.toolIds.map((toolId) => props.tools.find((tool) => tool.id === toolId)).filter(Boolean)
  }))
)

function iconFor(toolId) {
  if (toolId.startsWith('residential')) return 'home'
  if (toolId.startsWith('commercial')) return 'tower'
  if (toolId.startsWith('industrial')) return 'factory'
  if (toolId.startsWith('landfill')) return 'landfill'
  if (toolId.startsWith('school')) return 'school'
  if (toolId.startsWith('clinic')) return 'clinic'
  if (toolId.startsWith('police')) return 'police'
  if (toolId.startsWith('fire')) return 'fire'

  return {
    'terrain-water': 'terrain-water',
    'terrain-land': 'terrain-land',
    road: 'road',
    avenue: 'avenue',
    pole: 'pole',
    line: 'line',
    hydro: 'dam',
    pump: 'pump',
    pipe: 'pipe',
    inspect: 'inspect',
    bulldoze: 'bulldozer'
  }[toolId]
}

const visibilityOptions = [
  { id: 'zone', label: 'Zonas' },
  { id: 'road', label: 'Ruas' },
  { id: 'service', label: 'Serviços' },
  { id: 'power', label: 'Energia' },
  { id: 'water', label: 'Água' },
  { id: 'traffic', label: 'Fluxo' },
  { id: 'indicators', label: 'Marcadores' }
]
</script>

<template>
  <aside class="h-full overflow-y-auto border border-stone-700 bg-stone-900 p-3 shadow-2xl shadow-black/20">
    <div class="mb-3">
      <p class="text-[11px] uppercase tracking-[0.35em] text-stone-400">Ferramentas</p>
    </div>

    <div class="mb-4 border border-stone-700 bg-stone-950 p-3">
      <div class="mb-3 flex items-center justify-between">
        <p class="text-xs uppercase tracking-[0.28em] text-stone-400">Tempo</p>
        <button
          type="button"
          class="border border-stone-600 bg-stone-800 px-3 py-1.5 text-xs font-semibold text-stone-100 transition hover:border-stone-400"
          @click="emit('regenerate-map')"
        >
          Novo mapa
        </button>
      </div>
      <div class="grid grid-cols-4 gap-2">
        <button
          v-for="speed in speedModes"
          :key="speed.id"
          type="button"
          class="border px-2 py-2 text-xs transition"
          :class="selectedSpeed === speed.id
            ? 'border-stone-100 bg-stone-100 text-stone-950'
            : 'border-stone-700 bg-stone-900 text-stone-200 hover:border-stone-500'"
          @click="emit('select-speed', speed.id)"
        >
          {{ speed.label }}
        </button>
      </div>
    </div>

    <div class="mb-4 border border-stone-700 bg-stone-950 p-3">
      <p class="mb-2 text-xs uppercase tracking-[0.28em] text-stone-400">Camadas</p>
      <div class="grid grid-cols-2 gap-2">
        <button
          v-for="layer in layerModes"
          :key="layer.id"
          type="button"
          class="border px-3 py-2 text-sm transition"
          :class="selectedLayer === layer.id
            ? 'border-stone-100 bg-stone-100 text-stone-950'
            : 'border-stone-700 bg-stone-950 text-stone-200 hover:border-stone-500'"
          @click="emit('select-layer', layer.id)"
        >
          {{ layer.label }}
        </button>
      </div>
    </div>

    <div class="mb-4 border border-stone-700 bg-stone-950 p-3">
      <p class="mb-2 text-xs uppercase tracking-[0.28em] text-stone-400">Mapa temático</p>
      <div class="grid grid-cols-2 gap-2">
        <button
          v-for="overlay in overlayModes"
          :key="overlay.id"
          type="button"
          class="border px-3 py-2 text-sm transition"
          :class="selectedOverlay === overlay.id
            ? 'border-stone-100 bg-stone-100 text-stone-950'
            : 'border-stone-700 bg-stone-950 text-stone-200 hover:border-stone-500'"
          @click="emit('select-overlay', overlay.id)"
        >
          {{ overlay.label }}
        </button>
      </div>
    </div>

    <div class="mb-4 border border-stone-700 bg-stone-950 p-3">
      <p class="mb-2 text-xs uppercase tracking-[0.28em] text-stone-400">Visuais</p>
      <div class="grid grid-cols-2 gap-2">
        <button
          v-for="option in visibilityOptions"
          :key="option.id"
          type="button"
          class="border px-3 py-2 text-sm transition"
          :class="layerVisibility[option.id]
            ? 'border-stone-500 bg-stone-800 text-stone-100'
            : 'border-stone-800 bg-stone-950 text-stone-500 hover:border-stone-600'"
          @click="emit('toggle-layer-visibility', option.id)"
        >
          {{ option.label }}
        </button>
      </div>
    </div>

    <div class="grid gap-3">
      <section
        v-for="group in groupedTools"
        :key="group.id"
        class="border border-stone-700 bg-stone-950 p-3"
      >
        <p class="mb-2 text-[11px] uppercase tracking-[0.28em] text-stone-400">{{ group.label }}</p>
        <div class="grid grid-cols-1 gap-2">
          <button
            v-for="tool in group.tools"
            :key="tool.id"
            type="button"
            :title="`${tool.label} • ${tool.costLabel}`"
            class="w-full border px-2 py-2 transition duration-150"
            :class="selectedTool === tool.id
              ? 'border-stone-100 bg-stone-100 text-stone-950 shadow-lg shadow-black/20'
              : 'border-stone-700 bg-stone-950 text-stone-200 hover:border-stone-500 hover:bg-stone-800'"
            @click="emit('select-tool', tool.id)"
          >
            <div class="flex items-center gap-3">
              <div
                class="flex h-10 w-10 shrink-0 items-center justify-center border"
                :class="selectedTool === tool.id ? 'border-stone-400 bg-stone-200/80' : 'border-stone-700 bg-stone-900'"
              >
                <svg v-if="iconFor(tool.id) === 'home'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M4 11.5 12 5l8 6.5" />
                  <path d="M6.5 10.5V19h11v-8.5" />
                  <path d="M10 19v-4h4v4" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'tower'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M5 19V9h6v10" />
                  <path d="M13 19V5h6v14" />
                  <path d="M8 12h1M8 15h1M16 8h1M16 11h1M16 14h1" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'factory'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M3 19V9l5 3V9l5 3V7h8v12" />
                  <path d="M3 19h18" />
                  <path d="M17 7V4M20 7V3" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'terrain-water'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M12 4c3 3.8 5 6 5 8.6A5 5 0 0 1 7 12.6C7 10 9 7.8 12 4Z" />
                  <path d="M4 19c1.4-1.1 2.8-1.1 4.2 0 1.4 1.1 2.8 1.1 4.2 0 1.4-1.1 2.8-1.1 4.2 0 1.4 1.1 2.8 1.1 4.2 0" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'terrain-land'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M3 17h18" />
                  <path d="M5 17 9 12l3 2 4-4 3 2 0 5" />
                  <path d="M8 8h4" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'road'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M9 2h6l-1 20h-4z" />
                  <path d="M12 5v3M12 11v3M12 17v2" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'avenue'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M6 2h4l-1 20H7z" />
                  <path d="M14 2h4l1 20h-4z" />
                  <path d="M12 2v20" />
                  <path d="M8 6v2M8 12v2M16 6v2M16 12v2" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'pole'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M12 3v18" />
                  <path d="M7 7h10" />
                  <path d="M9 21h6" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'line'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M3 9h18" />
                  <path d="M3 15h18" />
                  <circle cx="6" cy="12" r="1" />
                  <circle cx="18" cy="12" r="1" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'dam'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M4 8h16v8H4z" />
                  <path d="M7 8v8M12 8v8M17 8v8" />
                  <path d="M4 18c2-1.3 4-.7 6 0s4 1.3 6 0 4-1.3 8 0" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'pump'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M6 19V8h8v11" />
                  <path d="M14 10h3l1.5 2.5V19" />
                  <path d="M9 5h7" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'pipe'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M4 12h8a4 4 0 0 0 4-4V4" />
                  <path d="M16 4h4" />
                  <path d="M4 12v8" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'landfill'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M3 17h18" />
                  <path d="M4 17 10 10l4 3 7-6" />
                  <path d="M6 8h4" />
                  <path d="M17 19h4" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'school'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M4 10 12 5l8 5" />
                  <path d="M6 10v9h12v-9" />
                  <path d="M10 19v-5h4v5" />
                  <path d="M18 7v-3" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'clinic'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <rect x="5" y="6" width="14" height="13" rx="2" />
                  <path d="M12 9v7M8.5 12.5h7" />
                  <path d="M19 10h2l1 2v7" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'police'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M12 4 6 6v5c0 4.2 2.5 6.8 6 9 3.5-2.2 6-4.8 6-9V6z" />
                  <path d="M12 8v6M9 11h6" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'fire'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M12 4c1 2 3 3.2 3 5.5 0 1.7-.9 2.9-2 4 .3-2.4-.8-3.8-2-5-1 1.2-3 2.9-3 6 0 3 2 5.5 5 5.5s5-2.2 5-5.4c0-2.6-1.3-4.6-3.7-6.7" />
                  <path d="M12 13c1.2 1 2 2.1 2 3.4 0 1.5-1 2.6-2 2.6s-2-1.1-2-2.6c0-1.2.6-2.3 2-3.4Z" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'inspect'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <circle cx="11" cy="11" r="5.5" />
                  <path d="M16 16l4 4" />
                </svg>
                <svg v-else-if="iconFor(tool.id) === 'bulldozer'" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current stroke-[1.8]">
                  <path d="M3 16h10l2-4h4" />
                  <path d="M8 12V8h5l2 4" />
                  <path d="M5 18h12" />
                  <circle cx="7" cy="18" r="1.5" />
                  <circle cx="14" cy="18" r="1.5" />
                </svg>
              </div>
              <p class="text-left text-[11px] font-semibold leading-tight">{{ tool.label }}</p>
            </div>
          </button>
        </div>
      </section>
    </div>
  </aside>
</template>
