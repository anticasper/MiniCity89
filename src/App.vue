<script setup>
import { ref } from 'vue'
import FinanceWindow from './components/FinanceWindow.vue'
import GameGrid from './components/GameGrid.vue'
import InfoPanel from './components/InfoPanel.vue'
import StartGameModal from './components/StartGameModal.vue'
import Toolbar from './components/Toolbar.vue'
import { useGame } from './composables/useGame'

const showToolbar = ref(true)
const showDashboard = ref(true)
const showFinance = ref(false)

const {
  alerts,
  beginPlacement,
  cityInfo,
  clock,
  difficulties,
  dragPreview,
  endPlacement,
  finance,
  gameStarted,
  grid,
  hasSave,
  heatmaps,
  history,
  hoveredTile,
  hoverDetails,
  inspectTile,
  layerModes,
  layerVisibility,
  loadGame,
  overlayModes,
  poweredTiles,
  regenerateMap,
  roadLoads,
  saveGame,
  selectTool,
  selectedLayer,
  selectedOverlay,
  selectedSpeed,
  selectedTool,
  setHoveredTile,
  setSelectedLayer,
  setSelectedOverlay,
  setSpeed,
  setTaxRate,
  soundEnabled,
  speedModes,
  startGame,
  stats,
  statusMessage,
  toggleLayerVisibility,
  toggleSound,
  tools,
  updatePlacement,
  wateredTiles
} = useGame()
</script>

<template>
  <main class="relative h-screen overflow-hidden bg-stone-950 text-stone-100">
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(124,179,66,0.18),_transparent_28%),linear-gradient(180deg,_rgba(19,34,16,0.96)_0%,_rgba(10,19,12,1)_100%)]"></div>

    <div class="relative z-10 flex h-full flex-col gap-3 p-3 md:p-4">
      <header class="border border-stone-700 bg-stone-950/95 px-4 py-3 shadow-2xl shadow-black/20">
        <div class="flex items-center justify-between gap-4">
          <div class="min-w-0">
            <p class="text-[11px] uppercase tracking-[0.4em] text-stone-500">MiniCity 89</p>
            <h1 class="truncate text-lg font-bold text-stone-100 md:text-2xl">
              {{ cityInfo.cityName || 'Cidade em Preparação' }}
            </h1>
            <p class="mt-1 text-sm text-stone-400">
              <template v-if="gameStarted">
                Prefeito: {{ cityInfo.mayorName }} · Dificuldade: {{ cityInfo.difficultyLabel }} · {{ clock.dateLabel }} às {{ clock.hourLabel }}
              </template>
              <template v-else>
                Defina a fundação da cidade para começar.
              </template>
            </p>
          </div>

          <div class="hidden border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-stone-300 xl:block !hidden">
            Mapa 96x96, rios e lagos procedurais, planejamento urbano em camadas.
          </div>

          <div class="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              class="border border-stone-700 bg-stone-900 px-3 py-2 text-sm font-semibold text-stone-200 transition hover:border-stone-500"
              @click="saveGame"
            >
              Salvar
            </button>
            <button
              type="button"
              class="border px-3 py-2 text-sm font-semibold transition"
              :class="hasSave ? 'border-stone-700 bg-stone-900 text-stone-200 hover:border-stone-500' : 'border-stone-800 bg-stone-900/40 text-stone-500'"
              :disabled="!hasSave"
              @click="loadGame"
            >
              Carregar
            </button>
            <button
              type="button"
              class="border px-3 py-2 text-sm font-semibold transition"
              :class="soundEnabled ? 'border-stone-100 bg-stone-100 text-stone-950' : 'border-stone-700 bg-stone-900 text-stone-200 hover:border-stone-500'"
              @click="toggleSound"
            >
              Som
            </button>
            <button
              type="button"
              class="border px-3 py-2 text-sm font-semibold transition"
              :class="showFinance ? 'border-stone-100 bg-stone-100 text-stone-950' : 'border-stone-700 bg-stone-900 text-stone-200 hover:border-stone-500'"
              @click="showFinance = !showFinance"
            >
              Finanças
            </button>
            <button
              type="button"
              class="border px-3 py-2 text-sm font-semibold transition"
              :class="showToolbar ? 'border-stone-100 bg-stone-100 text-stone-950' : 'border-stone-700 bg-stone-900 text-stone-200 hover:border-stone-500'"
              @click="showToolbar = !showToolbar"
            >
              Ferramentas
            </button>
            <button
              type="button"
              class="border px-3 py-2 text-sm font-semibold transition"
              :class="showDashboard ? 'border-stone-100 bg-stone-100 text-stone-950' : 'border-stone-700 bg-stone-900 text-stone-200 hover:border-stone-500'"
              @click="showDashboard = !showDashboard"
            >
              Dashboard
            </button>
          </div>
        </div>
      </header>

      <section
        class="min-h-0 flex-1 gap-3"
        :class="[
          'grid',
          showToolbar && showDashboard ? 'grid-cols-[15rem,minmax(0,1fr),24rem]' : '',
          showToolbar && !showDashboard ? 'grid-cols-[15rem,minmax(0,1fr)]' : '',
          !showToolbar && showDashboard ? 'grid-cols-[minmax(0,1fr),24rem]' : '',
          !showToolbar && !showDashboard ? 'grid-cols-[minmax(0,1fr)]' : ''
        ]"
      >
        <aside v-if="showToolbar" class="min-h-0 border border-stone-700 bg-stone-900/95">
          <Toolbar
            :layer-modes="layerModes"
            :layer-visibility="layerVisibility"
            :overlay-modes="overlayModes"
            :selected-layer="selectedLayer"
            :selected-overlay="selectedOverlay"
            :selected-speed="selectedSpeed"
            :selected-tool="selectedTool"
            :speed-modes="speedModes"
            :tools="tools"
            @regenerate-map="regenerateMap"
            @select-layer="setSelectedLayer"
            @select-overlay="setSelectedOverlay"
            @select-speed="setSpeed"
            @select-tool="selectTool"
            @toggle-layer-visibility="toggleLayerVisibility"
          />
        </aside>

        <section class="relative min-h-0 overflow-hidden border border-stone-700 bg-stone-950/70">
          <div class="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(114,164,72,0.22),transparent_0,transparent_28%),radial-gradient(circle_at_80%_70%,rgba(42,93,48,0.24),transparent_0,transparent_30%),linear-gradient(180deg,rgba(32,58,28,0.35)_0%,rgba(15,28,17,0)_45%,rgba(8,14,10,0.18)_100%)]"></div>
          <GameGrid
            class="relative h-full w-full px-2 py-2 md:px-3 md:py-3"
            :drag-preview="dragPreview"
            :grid="grid"
            :heatmaps="heatmaps"
            :hovered-tile="hoveredTile"
            :layer-visibility="layerVisibility"
            :placement-preview="hoverDetails?.preview ?? null"
            :powered-tiles="poweredTiles"
            :road-loads="roadLoads"
            :selected-layer="selectedLayer"
            :selected-overlay="selectedOverlay"
            :selected-tool="selectedTool"
            :watered-tiles="wateredTiles"
            @begin-placement="beginPlacement"
            @end-placement="endPlacement"
            @hover-tile="setHoveredTile"
            @inspect-tile="inspectTile"
            @update-placement="updatePlacement"
          />
        </section>

        <aside v-if="showDashboard" class="min-h-0 border border-stone-700 bg-stone-900/95">
          <InfoPanel :alerts="alerts" :clock="clock" :history="history" :hover-details="hoverDetails" :stats="stats" />
        </aside>
      </section>

      <footer class="border border-stone-700 bg-stone-950/95 px-4 py-3 text-sm text-stone-300 shadow-2xl shadow-black/15">
        <p>{{ statusMessage }}</p>
      </footer>
    </div>

    <FinanceWindow
      v-if="showFinance"
      :finance="finance"
      @close="showFinance = false"
      @set-tax="setTaxRate"
    />

    <StartGameModal
      v-if="!gameStarted"
      :difficulties="difficulties"
      @start="startGame"
    />
  </main>
</template>
