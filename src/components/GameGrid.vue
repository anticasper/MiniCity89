<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { spriteLayers, WATER_TERRAIN_FRAME_SRCS } from '../lib/tileSprites'

const props = defineProps({
  dragPreview: {
    type: Object,
    default: null
  },
  grid: {
    type: Array,
    required: true
  },
  heatmaps: {
    type: Object,
    required: true
  },
  hoveredTile: {
    type: Object,
    default: null
  },
  layerVisibility: {
    type: Object,
    required: true
  },
  poweredTiles: {
    type: Object,
    required: true
  },
  roadLoads: {
    type: Object,
    required: true
  },
  selectedLayer: {
    type: String,
    required: true
  },
  selectedOverlay: {
    type: String,
    required: true
  },
  placementPreview: {
    type: Object,
    default: null
  },
  selectedTool: {
    type: String,
    required: true
  },
  wateredTiles: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['begin-placement', 'end-placement', 'hover-tile', 'inspect-tile', 'update-placement'])

const isPainting = ref(false)
const isPanning = ref(false)
const panMoved = ref(false)
const pendingInspectTile = ref(null)
const viewportRef = ref(null)
const columns = computed(() => props.grid[0]?.length ?? 0)
const TILE_SIZE = 24
const TERRAIN_FRAME_COUNT = 6
const TERRAIN_FRAME_MS = 220
const SHOW_WATER_DEBUG = false

function preloadImage(src) {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve()
    image.onerror = () => resolve()
    image.src = src
  })
}

function opacityFor(layer) {
  if (!props.layerVisibility[layer]) {
    return 0
  }

  if (props.selectedLayer === 'all') {
    return 1
  }

  return props.selectedLayer === layer ? 1 : 0.18
}

function markerOpacity(layer) {
  if (!props.layerVisibility.indicators) {
    return 0
  }

  return opacityFor(layer)
}

function residentialPopulation(cell) {
  if (cell.zone.type !== 'residential') {
    return null
  }

  const table = [0, 2, 4, 7, 10, 14, 18, 24, 30]
  return table[Math.min(cell.zone.development, table.length - 1)] ?? 0
}

function startPaint(row, col) {
  isPainting.value = true
  emit('begin-placement', { row, col })
}

function startPan(event, tile = null) {
  if (!viewportRef.value) {
    return
  }

  isPanning.value = true
  panMoved.value = false
  pendingInspectTile.value = tile
  viewportRef.value.dataset.panStartX = String(event.clientX)
  viewportRef.value.dataset.panStartY = String(event.clientY)
  viewportRef.value.dataset.scrollStartLeft = String(viewportRef.value.scrollLeft)
  viewportRef.value.dataset.scrollStartTop = String(viewportRef.value.scrollTop)
}

function enterTile(row, col) {
  if (isPanning.value) {
    return
  }

  emit('hover-tile', { row, col })

  if (isPainting.value) {
    emit('update-placement', { row, col })
  }
}

function stopPaint() {
  if (isPainting.value) {
    emit('end-placement')
  }

  isPainting.value = false
}

function stopPan() {
  if (pendingInspectTile.value && !panMoved.value) {
    emit('inspect-tile', pendingInspectTile.value)
  }

  isPanning.value = false
  panMoved.value = false
  pendingInspectTile.value = null
}

function stopInteractions() {
  stopPaint()
  stopPan()
}

function handleMouseDown(row, col, event) {
  if (event.button === 1 || event.button === 2) {
    event.preventDefault()
    startPan(event)
    return
  }

  if (event.button !== 0) {
    return
  }

  if (props.selectedTool === 'inspect') {
    event.preventDefault()
    startPan(event, { row, col })
    return
  }

  startPaint(row, col)
}

function handleWindowMouseMove(event) {
  if (!isPanning.value || !viewportRef.value) {
    return
  }

  const startX = Number(viewportRef.value.dataset.panStartX ?? event.clientX)
  const startY = Number(viewportRef.value.dataset.panStartY ?? event.clientY)
  const scrollLeft = Number(viewportRef.value.dataset.scrollStartLeft ?? viewportRef.value.scrollLeft)
  const scrollTop = Number(viewportRef.value.dataset.scrollStartTop ?? viewportRef.value.scrollTop)
  const deltaX = event.clientX - startX
  const deltaY = event.clientY - startY

  if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
    panMoved.value = true
  }

  viewportRef.value.scrollLeft = scrollLeft - deltaX
  viewportRef.value.scrollTop = scrollTop - deltaY
}

function layerSprite(rowIndex, colIndex) {
  return spriteLayers(props.grid, rowIndex, colIndex)
}

function waterTileDebugLabel(rowIndex, colIndex) {
  const cell = props.grid[rowIndex]?.[colIndex]

  if (!cell || cell.terrain.type !== 'water') {
    return null
  }

  const ground = layerSprite(rowIndex, colIndex).ground

  if (ground?.tileCol === undefined || ground?.tileRow === undefined) {
    return null
  }

  return `${ground.tileCol},${ground.tileRow}`
}

function isAnimatedSprite(spec) {
  return Array.isArray(spec?.animationFrames) && spec.animationFrames.length > 0
}

function spriteStyle(spec, layerOpacity) {
  const backgroundSize = spec.sheetCols && spec.sheetRows
    ? `${spec.sheetCols * 100}% ${spec.sheetRows * 100}%`
    : spec.spanCols && spec.spanRows
    ? `${spec.spanCols * 100}% ${spec.spanRows * 100}%`
    : 'cover'
  const backgroundPosition = spec.sheetCols && spec.sheetRows
    ? `${spec.sheetCols > 1 ? (spec.tileCol / (spec.sheetCols - 1)) * 100 : 0}% ${spec.sheetRows > 1 ? (spec.tileRow / (spec.sheetRows - 1)) * 100 : 0}%`
    : spec.spanCols && spec.spanRows
    ? `${spec.spanCols > 1 ? (spec.offsetCol / (spec.spanCols - 1)) * 100 : 0}% ${spec.spanRows > 1 ? (spec.offsetRow / (spec.spanRows - 1)) * 100 : 0}%`
    : 'center'

  return {
    backgroundImage: `url(${spec.src})`,
    backgroundSize,
    backgroundPosition,
    backgroundRepeat: 'no-repeat',
    imageRendering: 'pixelated',
    opacity: layerOpacity,
    transform: `rotate(${spec.rotation}deg)`
  }
}

function animatedFrameStyle(spec, frameSrc, frameIndex, layerOpacity) {
  return {
    ...spriteStyle({ ...spec, src: frameSrc }, layerOpacity),
    animationDelay: `${-frameIndex * TERRAIN_FRAME_MS}ms`,
    animationDuration: `${TERRAIN_FRAME_COUNT * TERRAIN_FRAME_MS}ms`
  }
}

function roadMask(rowIndex, colIndex) {
  return {
    up: rowIndex > 0 && Boolean(props.grid[rowIndex - 1][colIndex].road.type),
    right: colIndex < columns.value - 1 && Boolean(props.grid[rowIndex][colIndex + 1].road.type),
    down: rowIndex < props.grid.length - 1 && Boolean(props.grid[rowIndex + 1][colIndex].road.type),
    left: colIndex > 0 && Boolean(props.grid[rowIndex][colIndex - 1].road.type)
  }
}

function avenueVariant(rowIndex, colIndex) {
  if (props.grid[rowIndex][colIndex].road.type !== 'avenue') {
    return null
  }

  const mask = roadMask(rowIndex, colIndex)

  if ((mask.left || mask.right) && !mask.up && !mask.down) {
    return 'horizontal'
  }

  if ((mask.up || mask.down) && !mask.left && !mask.right) {
    return 'vertical'
  }

  return 'node'
}

function trafficVariant(rowIndex, colIndex) {
  const load = props.roadLoads[`${rowIndex}-${colIndex}`] ?? 0

  if (load <= 0 || !props.grid[rowIndex][colIndex].road.type) {
    return null
  }

  const mask = roadMask(rowIndex, colIndex)

  if ((mask.left || mask.right) && !mask.up && !mask.down) {
    return 'horizontal'
  }

  if ((mask.up || mask.down) && !mask.left && !mask.right) {
    return 'vertical'
  }

  return 'node'
}

function trafficStyle(rowIndex, colIndex) {
  const load = props.roadLoads[`${rowIndex}-${colIndex}`] ?? 0
  const isAvenue = props.grid[rowIndex][colIndex].road.type === 'avenue'
  const speed = Math.max(0.8, (isAvenue ? 2.5 : 3) - Math.min(load, isAvenue ? 18 : 8) * 0.12)

  return {
    opacity: Math.min(1, 0.26 + load / (isAvenue ? 11 : 7)) * opacityFor('traffic'),
    animationDuration: `${speed}s`
  }
}

function overlayHue(mode, value) {
  if (mode === 'pollution' || mode === 'traffic') {
    return Math.round(120 - value * 1.2)
  }

  return Math.round(value * 1.2)
}

function overlayStyle(rowIndex, colIndex) {
  if (props.selectedOverlay === 'none') {
    return null
  }

  const value = props.heatmaps[props.selectedOverlay]?.[`${rowIndex}-${colIndex}`]

  if (value === undefined || value === null) {
    return null
  }

  const normalized = Math.max(0, Math.min(100, value))
  const hue = overlayHue(props.selectedOverlay, normalized)
  const alpha = 0.14 + normalized / 190

  return {
    backgroundColor: `hsla(${hue}, 88%, 52%, ${alpha})`,
    boxShadow: `inset 0 0 0 1px hsla(${hue}, 90%, 78%, ${Math.min(0.55, alpha + 0.08)})`
  }
}

function centerViewport() {
  const viewport = viewportRef.value

  if (!viewport) {
    return
  }

  viewport.scrollLeft = Math.max(0, (viewport.scrollWidth - viewport.clientWidth) / 2)
  viewport.scrollTop = Math.max(0, (viewport.scrollHeight - viewport.clientHeight) / 2)
}

function scheduleCenterViewport() {
  nextTick(() => {
    window.requestAnimationFrame(() => {
      centerViewport()
    })
  })
}

onMounted(async () => {
  scheduleCenterViewport()
  window.setTimeout(centerViewport, 120)

  await Promise.all(WATER_TERRAIN_FRAME_SRCS.map(preloadImage))

  window.addEventListener('mousemove', handleWindowMouseMove)
  window.addEventListener('mouseup', stopInteractions)
  window.addEventListener('blur', stopInteractions)
  window.addEventListener('resize', scheduleCenterViewport)
})

onBeforeUnmount(() => {
  window.removeEventListener('mousemove', handleWindowMouseMove)
  window.removeEventListener('mouseup', stopInteractions)
  window.removeEventListener('blur', stopInteractions)
  window.removeEventListener('resize', scheduleCenterViewport)
})

watch(
  () => props.grid.length,
  () => {
    scheduleCenterViewport()
  }
)
</script>

<template>
  <div ref="viewportRef" class="min-h-0 h-full w-full overflow-auto px-6 py-6" @contextmenu.prevent>
    <div class="flex min-h-full min-w-full justify-center">
      <div
        class="grid touch-none gap-0 select-none"
        :style="{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          width: `${columns * TILE_SIZE}px`
        }"
        @mouseleave="emit('hover-tile', null)"
        @mouseup="stopPaint"
      >
        <template v-for="(row, rowIndex) in grid" :key="rowIndex">
          <button
            v-for="(cell, colIndex) in row"
            :key="`${rowIndex}-${colIndex}`"
            type="button"
            class="tile-button relative overflow-hidden bg-transparent transition-transform duration-75 hover:z-10 hover:scale-[1.035]"
            :class="isPanning ? 'cursor-grabbing' : props.selectedTool === 'inspect' ? 'cursor-grab' : 'cursor-crosshair'"
            :style="{ width: `${TILE_SIZE}px`, height: `${TILE_SIZE}px` }"
            @mousedown="handleMouseDown(rowIndex, colIndex, $event)"
            @mouseenter="enterTile(rowIndex, colIndex)"
            @mouseup="stopInteractions"
          >
          <span
            v-if="!isAnimatedSprite(layerSprite(rowIndex, colIndex).ground)"
            class="absolute inset-0"
            :style="spriteStyle(layerSprite(rowIndex, colIndex).ground, 1)"
          />
          <template v-else>
            <span
              v-for="(frameSrc, frameIndex) in layerSprite(rowIndex, colIndex).ground.animationFrames"
              :key="`${rowIndex}-${colIndex}-ground-${frameIndex}`"
              class="water-animated-frame absolute inset-0"
              :style="animatedFrameStyle(layerSprite(rowIndex, colIndex).ground, frameSrc, frameIndex, 1)"
            />
          </template>
          <span class="tile-gridline absolute inset-0" />
          <span
            v-if="layerSprite(rowIndex, colIndex).terrainWater"
            class="absolute inset-0 origin-center"
            :style="spriteStyle(layerSprite(rowIndex, colIndex).terrainWater, opacityFor('water'))"
          />
          <span
            v-if="layerSprite(rowIndex, colIndex).road"
            class="absolute inset-0 origin-center"
            :style="spriteStyle(layerSprite(rowIndex, colIndex).road, opacityFor('road'))"
          />
          <span
            v-if="avenueVariant(rowIndex, colIndex) === 'horizontal'"
            class="avenue-overlay avenue-horizontal absolute inset-y-[18%] left-0 w-full"
            :style="{ opacity: opacityFor('road') }"
          />
          <span
            v-else-if="avenueVariant(rowIndex, colIndex) === 'vertical'"
            class="avenue-overlay avenue-vertical absolute inset-x-[18%] top-0 h-full"
            :style="{ opacity: opacityFor('road') }"
          />
          <span
            v-else-if="avenueVariant(rowIndex, colIndex) === 'node'"
            class="avenue-overlay avenue-node absolute inset-[18%]"
            :style="{ opacity: opacityFor('road') }"
          />
          <span
            v-if="trafficVariant(rowIndex, colIndex) === 'horizontal'"
            class="traffic-flow traffic-flow-horizontal absolute inset-y-[42%] left-[12%] h-[4px] w-[76%] rounded-full"
            :style="trafficStyle(rowIndex, colIndex)"
          />
          <span
            v-else-if="trafficVariant(rowIndex, colIndex) === 'vertical'"
            class="traffic-flow traffic-flow-vertical absolute left-[42%] top-[12%] h-[76%] w-[4px] rounded-full"
            :style="trafficStyle(rowIndex, colIndex)"
          />
          <span
            v-else-if="trafficVariant(rowIndex, colIndex) === 'node'"
            class="traffic-node absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
            :style="trafficStyle(rowIndex, colIndex)"
          />
          <span
            v-if="layerSprite(rowIndex, colIndex).zone"
            class="absolute inset-0 origin-center"
            :style="spriteStyle(layerSprite(rowIndex, colIndex).zone, opacityFor('zone'))"
          />
          <span
            v-if="layerSprite(rowIndex, colIndex).service"
            class="absolute inset-0 origin-center"
            :style="spriteStyle(layerSprite(rowIndex, colIndex).service, opacityFor('service'))"
          />
          <span
            v-if="layerSprite(rowIndex, colIndex).power"
            class="absolute inset-0 origin-center"
            :style="spriteStyle(layerSprite(rowIndex, colIndex).power, opacityFor('power'))"
          />
          <span
            v-if="layerSprite(rowIndex, colIndex).water"
            class="absolute inset-0 origin-center"
            :style="spriteStyle(layerSprite(rowIndex, colIndex).water, opacityFor('water'))"
          />

          <span
            v-if="overlayStyle(rowIndex, colIndex)"
            class="absolute inset-[2px] rounded-[3px]"
            :style="overlayStyle(rowIndex, colIndex)"
          />

          <span
            v-if="SHOW_WATER_DEBUG && waterTileDebugLabel(rowIndex, colIndex)"
            class="absolute inset-0 z-20 flex items-center justify-center text-[9px] font-bold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.95)]"
          >
            {{ waterTileDebugLabel(rowIndex, colIndex) }}
          </span>

          <span
            v-if="cell.zone.type === 'residential'"
            class="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-stone-950 drop-shadow-[0_1px_0_rgba(255,255,255,0.4)]"
            :style="{ opacity: markerOpacity('zone') }"
          >
            {{ residentialPopulation(cell) }}
          </span>

          <span
            v-if="poweredTiles[`${rowIndex}-${colIndex}`]"
            class="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-tl-sm bg-stone-100/90"
            :style="{ opacity: markerOpacity('power') }"
          />
          <span
            v-if="wateredTiles[`${rowIndex}-${colIndex}`]"
            class="absolute bottom-0 left-0 h-2.5 w-2.5 rounded-tr-sm bg-cyan-100/90"
            :style="{ opacity: markerOpacity('water') }"
          />

          <span
            v-if="hoveredTile?.row === rowIndex && hoveredTile?.col === colIndex"
            class="absolute inset-0 border-2"
            :class="placementPreview?.valid ? 'border-emerald-300/90' : 'border-rose-300/90'"
          />
          <span
            v-if="dragPreview?.cells?.[`${rowIndex}-${colIndex}`] && !(hoveredTile?.row === rowIndex && hoveredTile?.col === colIndex)"
            class="absolute inset-0 border"
            :class="dragPreview.cells[`${rowIndex}-${colIndex}`].valid ? 'border-emerald-400/70 bg-emerald-300/10' : 'border-rose-400/70 bg-rose-300/10'"
          />
          </button>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tile-button {
  box-shadow: inset 0 0 0 1px rgba(24, 31, 22, 0.72);
}

.tile-gridline {
  box-shadow:
    inset 0 0 0 1px rgba(232, 236, 214, 0.12),
    inset -1px -1px 0 rgba(12, 18, 10, 0.3);
  pointer-events: none;
}

.water-animated-frame {
  animation: water-frame-cycle steps(1) infinite;
}

.avenue-overlay {
  pointer-events: none;
  z-index: 1;
}

.avenue-horizontal {
  height: 64%;
  background:
    linear-gradient(
      180deg,
      rgba(215, 211, 199, 0.5) 0 12%,
      rgba(92, 96, 101, 0) 12% 28%,
      rgba(130, 168, 76, 0.96) 28% 72%,
      rgba(92, 96, 101, 0) 72% 88%,
      rgba(215, 211, 199, 0.5) 88% 100%
    );
}

.avenue-vertical {
  width: 64%;
  background:
    linear-gradient(
      90deg,
      rgba(215, 211, 199, 0.5) 0 12%,
      rgba(92, 96, 101, 0) 12% 28%,
      rgba(130, 168, 76, 0.96) 28% 72%,
      rgba(92, 96, 101, 0) 72% 88%,
      rgba(215, 211, 199, 0.5) 88% 100%
    );
}

.avenue-node {
  border-radius: 4px;
  background:
    radial-gradient(circle at center, rgba(130, 168, 76, 0.96) 0 42%, rgba(96, 101, 106, 0.18) 42% 100%);
}

.traffic-flow {
  background: linear-gradient(90deg, rgba(255, 214, 102, 0.1), rgba(255, 214, 102, 0.95), rgba(255, 214, 102, 0.1));
}

.traffic-flow-horizontal {
  animation: traffic-horizontal linear infinite;
}

.traffic-flow-vertical {
  animation: traffic-vertical linear infinite;
}

.traffic-node {
  background: radial-gradient(circle, rgba(255, 214, 102, 1) 0%, rgba(255, 170, 64, 0.9) 55%, rgba(255, 170, 64, 0.15) 100%);
  animation: traffic-node ease-in-out infinite;
}

@keyframes traffic-horizontal {
  0% {
    transform: translateX(-45%);
  }

  100% {
    transform: translateX(45%);
  }
}

@keyframes traffic-vertical {
  0% {
    transform: translateY(-45%);
  }

  100% {
    transform: translateY(45%);
  }
}

@keyframes traffic-node {
  0%,
  100% {
    transform: translate(-50%, -50%) scale(0.75);
  }

  50% {
    transform: translate(-50%, -50%) scale(1.15);
  }
}

@keyframes water-frame-cycle {
  0%,
  16.66% {
    opacity: 1;
  }

  16.67%,
  100% {
    opacity: 0;
  }
}
</style>
