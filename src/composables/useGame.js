import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const GRID_SIZE = 48
const DEFAULT_STARTING_MONEY = 20000
const BASE_TICK_MS = 1200
const START_YEAR = 1900
const MONTH_LENGTH = 30
const HOURS_PER_DAY = 24
const HOURS_PER_WEEK = HOURS_PER_DAY * 7
const DEFAULT_TAX_RATES = {
  residential: 8,
  commercial: 10,
  industrial: 11
}

const DIFFICULTY_LEVELS = {
  easy: { id: 'easy', label: 'F\u00E1cil', startingMoney: 30000 },
  normal: { id: 'normal', label: 'Normal', startingMoney: 20000 },
  hard: { id: 'hard', label: 'Dif\u00EDcil', startingMoney: 12000 }
}

const TILE_COSTS = {
  residential: 12,
  commercial: 18,
  industrial: 20,
  'terrain-water': 8,
  'terrain-land': 5,
  road: 4,
  avenue: 9,
  pole: 6,
  line: 5,
  hydro: 120,
  pump: 90,
  pipe: 4,
  landfill: 100,
  school: 140,
  clinic: 160,
  police: 160,
  fire: 170,
  inspect: 0,
  bulldoze: 0
}

const SERVICE_LEVELS = {
  landfill: [
    { label: 'Ecoponto', capacity: 18, upkeep: 12, buildCost: 100, width: 1, height: 1 },
    { label: 'Central de Coleta', capacity: 42, upkeep: 22, buildCost: 180, width: 2, height: 2 },
    { label: 'Aterro Sanit\u00E1rio Local', capacity: 74, upkeep: 34, buildCost: 300, width: 3, height: 2 },
    { label: 'Aterro Regional', capacity: 110, upkeep: 50, buildCost: 460, width: 3, height: 3 }
  ],
  school: [
    { label: 'Escola Municipal', capacity: 20, radius: 4, upkeep: 14, buildCost: 140, width: 1, height: 1 },
    { label: 'Escola de Bairro', capacity: 38, radius: 5, upkeep: 24, buildCost: 240, width: 2, height: 2 },
    { label: 'Escola Estadual', capacity: 64, radius: 6, upkeep: 38, buildCost: 380, width: 3, height: 2 },
    { label: 'Campus', capacity: 96, radius: 8, upkeep: 54, buildCost: 560, width: 3, height: 3 }
  ],
  clinic: [
    { label: 'Posto de Sa\u00FAde', capacity: 20, radius: 4, upkeep: 18, buildCost: 160, width: 1, height: 1 },
    { label: 'UBS Ampliada', capacity: 38, radius: 5, upkeep: 28, buildCost: 260, width: 2, height: 2 },
    { label: 'UPA', capacity: 66, radius: 6, upkeep: 42, buildCost: 420, width: 3, height: 2 },
    { label: 'Hospital', capacity: 100, radius: 8, upkeep: 60, buildCost: 620, width: 3, height: 3 }
  ],
  police: [
    { label: 'Base Policial', capacity: 22, radius: 4, upkeep: 18, buildCost: 160, width: 1, height: 1 },
    { label: 'Posto Integrado', capacity: 40, radius: 5, upkeep: 28, buildCost: 250, width: 2, height: 2 },
    { label: 'Delegacia', capacity: 68, radius: 7, upkeep: 42, buildCost: 400, width: 3, height: 2 },
    { label: 'Batalh\u00E3o', capacity: 104, radius: 9, upkeep: 60, buildCost: 580, width: 3, height: 3 }
  ],
  fire: [
    { label: 'Brigada Local', capacity: 18, radius: 4, upkeep: 18, buildCost: 170, width: 1, height: 1 },
    { label: 'Posto dos Bombeiros', capacity: 36, radius: 5, upkeep: 30, buildCost: 280, width: 2, height: 2 },
    { label: 'Esta\u00E7\u00E3o de Bombeiros', capacity: 64, radius: 7, upkeep: 44, buildCost: 430, width: 3, height: 2 },
    { label: 'Comando Regional', capacity: 96, radius: 9, upkeep: 62, buildCost: 620, width: 3, height: 3 }
  ]
}

const AREA_TIER_LABELS = {
  popular: 'Popular',
  consolidado: 'Consolidado',
  nobre: 'Nobre'
}

const DECAY_BALANCE = {
  hoursPerStep: 24,
  baseRecovery: 1.4,
  missingCoreService: {
    roadAccess: 2.1,
    powered: 2.3,
    watered: 2.3,
    garbageServed: 2
  },
  missingCoverage: {
    healthServed: 0.8,
    securityServed: 0.8,
    fireServed: 1,
    educationServed: 0.8
  },
  pollution: {
    elevated: 1,
    severe: 1.8
  },
  traffic: 1.1,
  landValue: {
    low: 1.2,
    critical: 2
  },
  firePenalty: 8,
  areaTierRelief: {
    consolidado: 0.35,
    nobre: 0.75
  },
  decayingThreshold: 40,
  abandonThreshold: 82,
  recoverThreshold: 22
}

const SAVE_STORAGE_KEY = 'minicity89-save-v1'

const DENSITY_LABELS = {
  low: 'Baixa',
  medium: 'Media',
  high: 'Alta',
  vertical: 'Vertical'
}

const DENSITY_ALIAS_TO_LEVEL = {
  low: 1,
  medium: 2,
  high: 3,
  vertical: 4
}

const DENSITY_LEVEL_TO_ALIAS = {
  1: 'low',
  2: 'medium',
  3: 'high',
  4: 'vertical'
}

const ZONE_TOOL_COSTS = {
  residential: { low: 12, medium: 18, high: 24, vertical: 32 },
  commercial: { low: 18, medium: 26, high: 34, vertical: 44 },
  industrial: { low: 20, medium: 28, high: 36, vertical: 46 }
}

const TOOLS = [
  ...['residential', 'commercial', 'industrial'].flatMap((type) =>
    ['low', 'medium', 'high', 'vertical'].map((density) => ({
      id: `${type}-${density}`,
      label: `${{
        residential: 'Residencial',
        commercial: 'Comercial',
        industrial: 'Industrial'
      }[type]} ${DENSITY_LABELS[density]}`,
      swatch: {
        residential: '#7cb342',
        commercial: '#42a5f5',
        industrial: '#fdd835'
      }[type],
      costLabel: `$${ZONE_TOOL_COSTS[type][density]}`
    }))
  ),
  { id: 'terrain-water', label: 'Abrir Agua', swatch: '#4fc3f7', costLabel: '$8' },
  { id: 'terrain-land', label: 'Aterrar', swatch: '#689f38', costLabel: '$5' },
  { id: 'road', label: 'Rua', swatch: '#757575', costLabel: '$4' },
  { id: 'avenue', label: 'Avenida', swatch: '#616161', costLabel: '$9' },
  { id: 'pole', label: 'Poste', swatch: '#795548', costLabel: '$6' },
  { id: 'line', label: 'Linha', swatch: '#e53935', costLabel: '$5' },
  { id: 'hydro', label: 'Hidrel\u00E9trica', swatch: '#00bcd4', costLabel: '$120' },
  { id: 'pump', label: 'Bomba d\u2019\u00E1gua', swatch: '#00bcd4', costLabel: '$90' },
  { id: 'pipe', label: 'Encanamento', swatch: '#00bcd4', costLabel: '$4' },
  ...Object.entries(SERVICE_LEVELS).flatMap(([type, levels]) =>
    levels.map((levelConfig, index) => ({
      id: `${type}-${index + 1}`,
      label: levelConfig.label,
      swatch: {
        landfill: '#8d6e63',
        school: '#ab47bc',
        clinic: '#ef5350',
        police: '#5c6bc0',
        fire: '#fb923c'
      }[type],
      costLabel: `$${levelConfig.buildCost}`
    }))
  ),
  { id: 'inspect', label: 'Inspecionar', swatch: '#cfd8dc', costLabel: 'Detalhes' },
  { id: 'bulldoze', label: 'Demolir', swatch: '#2d5a27', costLabel: 'Limpar' }
]

const LAYERS = [
  { id: 'all', label: 'Todas' },
  { id: 'zone', label: 'Zonas' },
  { id: 'road', label: 'Ruas' },
  { id: 'service', label: 'Servi\u00E7os' },
  { id: 'power', label: 'El\u00E9trica' },
  { id: 'water', label: '\u00C1gua' }
]

const OVERLAY_MODES = [
  { id: 'none', label: 'Sem mapa' },
  { id: 'pollution', label: 'Polui\u00E7\u00E3o' },
  { id: 'landValue', label: 'Terreno' },
  { id: 'services', label: 'Servi\u00E7os' },
  { id: 'garbage', label: 'Lixo' },
  { id: 'education', label: 'Educa\u00E7\u00E3o' },
  { id: 'health', label: 'Sa\u00FAde' },
  { id: 'security', label: 'Seguran\u00E7a' },
  { id: 'fire', label: 'Bombeiros' },
  { id: 'decay', label: 'Decad\u00EAncia' },
  { id: 'traffic', label: 'Tr\u00E2nsito' }
]

const DEFAULT_LAYER_VISIBILITY = {
  zone: true,
  road: true,
  service: true,
  power: true,
  water: true,
  traffic: true,
  indicators: true
}

const TIME_SPEEDS = [
  { id: 'paused', label: 'Pausa', hoursPerTick: 0 },
  { id: '1x', label: '1x', hoursPerTick: 1 },
  { id: '3x', label: '3x', hoursPerTick: 3 },
  { id: '6x', label: '6x', hoursPerTick: 6 }
]

const ZONE_TYPES = new Set(['residential', 'commercial', 'industrial'])
const ROAD_TYPES = new Set(['road', 'avenue'])
const POWER_TYPES = new Set(['pole', 'line', 'hydro'])
const WATER_TYPES = new Set(['pump', 'pipe'])
const SERVICE_TYPES = new Set(['landfill', 'school', 'clinic', 'police', 'fire'])

function zoneToolMeta(toolId) {
  const match = /^(residential|commercial|industrial)-(low|medium|high|vertical)$/.exec(toolId)

  if (!match) {
    return null
  }

  return {
    baseType: match[1],
    densityAlias: match[2],
    densityLevel: DENSITY_ALIAS_TO_LEVEL[match[2]]
  }
}

function serviceToolMeta(toolId) {
  const match = /^(landfill|school|clinic|police|fire)-([1-4])$/.exec(toolId)

  if (!match) {
    return null
  }

  return {
    baseType: match[1],
    level: Number(match[2])
  }
}

function isZoneTool(toolId) {
  return Boolean(zoneToolMeta(toolId))
}

function isServiceTool(toolId) {
  return Boolean(serviceToolMeta(toolId))
}

function maxServiceLevel(type) {
  return SERVICE_LEVELS[type]?.length ?? 0
}

function serviceLevelConfig(type, level = 1) {
  const levels = SERVICE_LEVELS[type] ?? []
  return levels[Math.max(0, level - 1)] ?? null
}

function nextServiceLevel(service) {
  if (!service?.type) {
    return null
  }

  const nextLevel = service.level + 1
  return nextLevel <= maxServiceLevel(service.type) ? nextLevel : null
}

function serviceBuildCost(type, level = 1) {
  return serviceLevelConfig(type, level)?.buildCost ?? TILE_COSTS[type] ?? 0
}

function serviceUpgradeCost(type, currentLevel, targetLevel = currentLevel + 1) {
  const currentCost = serviceBuildCost(type, currentLevel)
  const nextCost = serviceBuildCost(type, targetLevel)
  return nextCost > currentCost ? nextCost - currentCost : 0
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function zoneDensityLevel(development) {
  if (development <= 0) return 0
  if (development <= 2) return 1
  if (development <= 4) return 2
  if (development <= 6) return 3
  return 4
}

function zoneDensityLabel(development) {
  return {
    0: 'Planejada',
    1: 'Baixa',
    2: 'Media',
    3: 'Alta',
    4: 'Vertical'
  }[zoneDensityLevel(development)]
}

function plannedDensityLabel(level) {
  return {
    1: 'Baixa',
    2: 'Media',
    3: 'Alta',
    4: 'Vertical'
  }[level] ?? 'Baixa'
}

function maxDevelopmentForDensity(level) {
  return {
    1: 2,
    2: 4,
    3: 6,
    4: 8
  }[level] ?? 2
}

function zoneResidentsCount(cell) {
  if (cell.zone.type !== 'residential') {
    return 0
  }

  const table = [0, 2, 4, 7, 10, 14, 18, 24, 30]
  return table[Math.min(cell.zone.development, table.length - 1)] ?? 0
}

function zoneCommercialJobs(cell) {
  if (cell.zone.type !== 'commercial') {
    return 0
  }

  const table = [0, 3, 4, 6, 8, 11, 14, 18, 22]
  return table[Math.min(cell.zone.development, table.length - 1)] ?? 0
}

function zoneIndustrialJobs(cell) {
  if (cell.zone.type !== 'industrial') {
    return 0
  }

  const table = [0, 4, 6, 8, 11, 15, 19, 24, 30]
  return table[Math.min(cell.zone.development, table.length - 1)] ?? 0
}

function createZone(
  type = null,
  development = 0,
  plannedDensity = 1,
  powered = false,
  watered = false,
  roadAccess = false,
  traffic = 0,
  garbageServed = false,
  educationServed = false,
  healthServed = false,
  securityServed = false,
  fireServed = false,
  pollution = 0,
  landValue = 50,
  fireRisk = 0,
  onFire = 0,
  decay = 0,
  abandoned = false,
  areaTier = 'popular'
) {
  return {
    type,
    development,
    plannedDensity,
    powered,
    watered,
    roadAccess,
    traffic,
    garbageServed,
    educationServed,
    healthServed,
    securityServed,
    fireServed,
    pollution,
    landValue,
    fireRisk,
    onFire,
    decay,
    abandoned,
    areaTier
  }
}

function createPower(type = null, powered = false) {
  return {
    type,
    powered
  }
}

function createWater(type = null, supplied = false) {
  return {
    type,
    supplied
  }
}

function createService(type = null, active = false, level = 0, rootRow = null, rootCol = null, part = 'head') {
  return {
    type,
    active,
    level,
    rootRow,
    rootCol,
    part
  }
}

function createTerrain(type = 'land') {
  return {
    type
  }
}

function createClock(totalHours = 6) {
  return { totalHours }
}

function createDemand() {
  return {
    residential: 50,
    commercial: 50,
    industrial: 50
  }
}

function createTaxRates() {
  return { ...DEFAULT_TAX_RATES }
}

function createStats() {
  return {
    population: 0,
    money: DEFAULT_STARTING_MONEY,
    powerUsage: 0,
    powerCapacity: 0,
    poweredBuildings: 0,
    waterUsage: 0,
    waterCapacity: 0,
    wateredBuildings: 0,
    jobs: 0,
    roadConnectedBuildings: 0,
    trafficLoad: 0,
    trafficCapacity: 0,
    congestedRoads: 0,
    garbageUsage: 0,
    garbageCapacity: 0,
    garbageServedBuildings: 0,
    garbageUnservedBuildings: 0,
    educationUsage: 0,
    educationCapacity: 0,
    educatedBuildings: 0,
    healthUsage: 0,
    healthCapacity: 0,
    healthyBuildings: 0,
    securityUsage: 0,
    securityCapacity: 0,
    securedBuildings: 0,
    fireUsage: 0,
    fireCapacity: 0,
    fireProtectedBuildings: 0,
    activeFires: 0,
    pollutionAverage: 0,
    pollutedZones: 0,
    landValueAverage: 50,
    premiumZones: 0,
    depressedZones: 0,
    decayingZones: 0,
    abandonedZones: 0,
    areaTiers: {
      popular: 0,
      consolidado: 0,
      nobre: 0
    },
    weeklyRevenue: 0,
    weeklyExpenses: 0,
    weeklyNet: 0,
    projectedRevenueBySector: {
      residential: 0,
      commercial: 0,
      industrial: 0
    },
    projectedExpenseByArea: {
      residential: 0,
      commercial: 0,
      industrial: 0,
      roads: 0,
      power: 0,
      water: 0,
      services: 0
    },
    demand: createDemand()
  }
}

function startingMoneyForDifficulty(difficultyId = 'normal') {
  return DIFFICULTY_LEVELS[difficultyId]?.startingMoney ?? DIFFICULTY_LEVELS.normal.startingMoney
}

function createHeatmapStore() {
  return {
    pollution: {},
    landValue: {},
    services: {},
    garbage: {},
    education: {},
    health: {},
    security: {},
    fire: {},
    decay: {},
    traffic: {}
  }
}

function createHistoryPoint(clockTotalHours, statsSnapshot) {
  const formatted = formatClock(clockTotalHours)

  return {
    id: `${clockTotalHours}-${statsSnapshot.population}-${statsSnapshot.money}-${statsSnapshot.jobs}`,
    label: `${formatted.day}/${formatted.month} ${formatted.hourLabel}`,
    population: statsSnapshot.population,
    money: statsSnapshot.money,
    jobs: statsSnapshot.jobs
  }
}

function serviceFootprint(type, level) {
  const config = serviceLevelConfig(type, level)

  if (!config) {
    return []
  }

  const cells = []

  for (let rowOffset = 0; rowOffset < config.height; rowOffset += 1) {
    for (let colOffset = 0; colOffset < config.width; colOffset += 1) {
      cells.push({ rowOffset, colOffset })
    }
  }

  return cells
}

function resolveServiceRoot(cell, row, col) {
  if (!cell.service.type) {
    return null
  }

  return {
    row: cell.service.rootRow ?? row,
    col: cell.service.rootCol ?? col
  }
}

function serviceCellsAt(type, level, rootRow, rootCol) {
  return serviceFootprint(type, level).map(({ rowOffset, colOffset }) => ({
    row: rootRow + rowOffset,
    col: rootCol + colOffset,
    part: rowOffset === 0 && colOffset === 0 ? 'head' : 'body'
  }))
}

function isServiceHead(cell) {
  return Boolean(cell.service.type) && cell.service.part !== 'body'
}

function buildHeatmapStore(grid, roadLoads) {
  const store = createHeatmapStore()

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = grid[row][col]
      const key = `${row}-${col}`

      if (cell.zone.type) {
        const publicServiceScore = [
          cell.zone.garbageServed ? 100 : 12,
          cell.zone.educationServed ? 100 : 12,
          cell.zone.healthServed ? 100 : 12,
          cell.zone.securityServed ? 100 : 12
        ]
        const networkScore = [
          cell.zone.roadAccess ? 100 : 0,
          cell.zone.powered ? 100 : 0,
          cell.zone.watered ? 100 : 0
        ]

        store.pollution[key] = cell.zone.pollution
        store.landValue[key] = cell.zone.landValue
        store.garbage[key] = cell.zone.garbageServed ? 100 : 14
        store.education[key] = cell.zone.educationServed ? 100 : 14
        store.health[key] = cell.zone.healthServed ? 100 : 14
        store.security[key] = cell.zone.securityServed ? 100 : 14
        store.fire[key] = cell.zone.fireServed ? Math.max(0, 100 - cell.zone.fireRisk) : 14
        store.decay[key] = clamp(Math.round(cell.zone.decay), 0, 100)
        store.services[key] = Math.round(
          [...publicServiceScore, ...networkScore].reduce((sum, value) => sum + value, 0) /
          (publicServiceScore.length + networkScore.length)
        )
        store.traffic[key] = cell.zone.traffic
      }

      if (cell.road.type) {
        const roadCapacity = cell.road.type === 'avenue' ? 18 : 8
        store.traffic[key] = clamp(Math.round(((roadLoads[key] ?? 0) / roadCapacity) * 100), 0, 100)
      }

      if (cell.service.type) {
        const serviceLevelValue = clamp(cell.service.level * 34, 35, 100)
        store.services[key] = serviceLevelValue

        if (cell.service.type === 'landfill') {
          store.garbage[key] = serviceLevelValue
        }

        if (cell.service.type === 'school') {
          store.education[key] = serviceLevelValue
        }

        if (cell.service.type === 'clinic') {
          store.health[key] = serviceLevelValue
        }

        if (cell.service.type === 'police') {
          store.security[key] = serviceLevelValue
        }

        if (cell.service.type === 'fire') {
          store.fire[key] = serviceLevelValue
        }
      }
    }
  }

  return store
}

function inBounds(row, col) {
  return row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE
}

function getNeighbors(row, col) {
  return [
    [row - 1, col],
    [row + 1, col],
    [row, col - 1],
    [row, col + 1]
  ].filter(([nextRow, nextCol]) => inBounds(nextRow, nextCol))
}

function createTerrainMap() {
  const map = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill('land'))
  const riverCount = randomInt(1, 2)
  const lakeCount = randomInt(2, 4)

  for (let riverIndex = 0; riverIndex < riverCount; riverIndex += 1) {
    let row = randomInt(0, GRID_SIZE - 1)
    let col = Math.random() > 0.5 ? 0 : GRID_SIZE - 1
    let previousDirection = col === 0 ? 'right' : 'left'
    const steps = randomInt(24, 42)

    for (let step = 0; step < steps; step += 1) {
      map[row][col] = 'water'

      for (const [adjacentRow, adjacentCol] of getNeighbors(row, col)) {
        if (Math.random() > 0.55) {
          map[adjacentRow][adjacentCol] = 'water'
        }
      }

      const directions = []

      if (row > 0) directions.push('up')
      if (row < GRID_SIZE - 1) directions.push('down')
      if (col > 0) directions.push('left')
      if (col < GRID_SIZE - 1) directions.push('right')

      const weighted = directions.flatMap((direction) => {
        if (direction === previousDirection) {
          return [direction, direction, direction]
        }

        return [direction, direction === previousDirection ? direction : direction]
      })

      const direction = weighted[randomInt(0, weighted.length - 1)]
      previousDirection = direction

      if (direction === 'up') row -= 1
      if (direction === 'down') row += 1
      if (direction === 'left') col -= 1
      if (direction === 'right') col += 1

      row = clamp(row, 0, GRID_SIZE - 1)
      col = clamp(col, 0, GRID_SIZE - 1)
    }
  }

  for (let lakeIndex = 0; lakeIndex < lakeCount; lakeIndex += 1) {
    const centerRow = randomInt(2, GRID_SIZE - 3)
    const centerCol = randomInt(2, GRID_SIZE - 3)
    const radius = randomInt(1, 2)

    for (let row = centerRow - radius; row <= centerRow + radius; row += 1) {
      for (let col = centerCol - radius; col <= centerCol + radius; col += 1) {
        if (!inBounds(row, col)) {
          continue
        }

        const distance = Math.abs(row - centerRow) + Math.abs(col - centerCol)

        if (distance <= radius + (Math.random() > 0.7 ? 1 : 0)) {
          map[row][col] = 'water'
        }
      }
    }
  }

  return map
}

function createCell(terrainType = 'land') {
  return {
    terrain: createTerrain(terrainType),
    zone: createZone(),
    road: {
      type: null
    },
    power: createPower(),
    water: createWater(),
    service: createService()
  }
}

function createGrid() {
  return createTerrainMap().map((row) =>
    row.map((terrainType) => createCell(terrainType))
  )
}

function cloneGrid(grid) {
  return grid.map((row) =>
    row.map((cell) => ({
      terrain: { ...cell.terrain },
      zone: { ...cell.zone },
      road: { ...cell.road },
      power: { ...cell.power },
      water: { ...cell.water },
      service: { ...cell.service }
    }))
  )
}

function getVisibleType(cell) {
  if (cell.zone.type) return cell.zone.type
  if (cell.power.type === 'hydro') return 'hydro'
  if (cell.water.type === 'pump') return 'pump'
  if (cell.service.type === 'landfill') return 'landfill'
  if (cell.service.type === 'school') return 'school'
  if (cell.service.type === 'clinic') return 'clinic'
  if (cell.service.type === 'police') return 'police'
  if (cell.road.type === 'avenue') return 'avenue'
  if (cell.road.type) return 'road'
  if (cell.power.type === 'line') return 'line'
  if (cell.power.type === 'pole') return 'pole'
  if (cell.water.type === 'pipe') return 'pipe'
  if (cell.terrain.type === 'water') return 'terrain-water'
  return 'empty'
}

function countStructures(grid) {
  return grid.flat().reduce((total, cell) => {
    let amount = total
    if (cell.zone.type) amount += 1
    if (cell.road.type) amount += 1
    if (cell.power.type) amount += 1
    if (cell.water.type) amount += 1
    if (cell.service.type) amount += 1
    return amount
  }, 0)
}

function computePowerState(grid) {
  const nextGrid = cloneGrid(grid)
  const poweredNetwork = new Set()
  const queue = []

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]
      cell.power.powered = false
      cell.zone.powered = false

      if (cell.power.type === 'hydro') {
        const key = `${row}-${col}`
        poweredNetwork.add(key)
        queue.push([row, col])
        cell.power.powered = true
      }
    }
  }

  while (queue.length > 0) {
    const [row, col] = queue.shift()

    for (const [nextRow, nextCol] of getNeighbors(row, col)) {
      const nextCell = nextGrid[nextRow][nextCol]
      const key = `${nextRow}-${nextCol}`

      if (poweredNetwork.has(key)) {
        continue
      }

      if (POWER_TYPES.has(nextCell.power.type)) {
        poweredNetwork.add(key)
        nextCell.power.powered = true
        queue.push([nextRow, nextCol])
      }
    }
  }

  let powerUsage = 0
  let poweredBuildings = 0

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (!cell.zone.type) {
        continue
      }

      const adjacentToPoweredNetwork = getNeighbors(row, col).some(([nextRow, nextCol]) =>
        poweredNetwork.has(`${nextRow}-${nextCol}`)
      )

      cell.zone.powered = adjacentToPoweredNetwork

      if (cell.zone.powered) {
        powerUsage += 1
        poweredBuildings += 1
      }
    }
  }

  return {
    grid: nextGrid,
    powerUsage,
    powerCapacity: nextGrid.flat().filter((cell) => cell.power.type === 'hydro').length * 24,
    poweredBuildings,
    poweredNetwork
  }
}

function computeWaterState(grid) {
  const nextGrid = cloneGrid(grid)
  const suppliedNetwork = new Set()
  const queue = []

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]
      cell.water.supplied = false
      cell.zone.watered = false

      if (cell.water.type === 'pump' && cell.terrain.type === 'water') {
        const key = `${row}-${col}`
        suppliedNetwork.add(key)
        queue.push([row, col])
        cell.water.supplied = true
      }
    }
  }

  while (queue.length > 0) {
    const [row, col] = queue.shift()

    for (const [nextRow, nextCol] of getNeighbors(row, col)) {
      const nextCell = nextGrid[nextRow][nextCol]
      const key = `${nextRow}-${nextCol}`

      if (suppliedNetwork.has(key)) {
        continue
      }

      if (WATER_TYPES.has(nextCell.water.type)) {
        suppliedNetwork.add(key)
        nextCell.water.supplied = true
        queue.push([nextRow, nextCol])
      }
    }
  }

  let waterUsage = 0
  let wateredBuildings = 0

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (!cell.zone.type) {
        continue
      }

      const adjacentToWaterNetwork = getNeighbors(row, col).some(([nextRow, nextCol]) =>
        suppliedNetwork.has(`${nextRow}-${nextCol}`)
      )

      cell.zone.watered = adjacentToWaterNetwork

      if (cell.zone.watered) {
        waterUsage += 1
        wateredBuildings += 1
      }
    }
  }

  return {
    grid: nextGrid,
    waterUsage,
    waterCapacity: nextGrid.flat().filter((cell) => cell.water.type === 'pump').length * 20,
    wateredBuildings,
    suppliedNetwork
  }
}

function computeRoadAccessState(grid) {
  const nextGrid = cloneGrid(grid)
  let roadConnectedBuildings = 0

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (!cell.zone.type) {
        continue
      }

      const adjacentRoad = getNeighbors(row, col).some(([nextRow, nextCol]) =>
        ROAD_TYPES.has(nextGrid[nextRow][nextCol].road.type)
      )

      cell.zone.roadAccess = adjacentRoad

      if (adjacentRoad) {
        roadConnectedBuildings += 1
      }
    }
  }

  return {
    grid: nextGrid,
    roadConnectedBuildings
  }
}

function zoneTrafficDemand(cell) {
  if (cell.zone.type === 'residential') {
    return Math.max(1, Math.ceil(zoneResidentsCount(cell) / 5))
  }

  if (cell.zone.type === 'commercial') {
    return Math.max(2, Math.ceil(zoneCommercialJobs(cell) / 4))
  }

  if (cell.zone.type === 'industrial') {
    return Math.max(3, Math.ceil(zoneIndustrialJobs(cell) / 5))
  }

  return 0
}

function computeTrafficState(grid) {
  const nextGrid = cloneGrid(grid)
  const roadLoads = {}

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (!cell.zone.type) {
        continue
      }

      const adjacentRoads = getNeighbors(row, col).filter(
        ([nextRow, nextCol]) => ROAD_TYPES.has(nextGrid[nextRow][nextCol].road.type)
      )

      if (adjacentRoads.length === 0) {
        cell.zone.traffic = 100
        continue
      }

      const distributedLoad = zoneTrafficDemand(cell) / adjacentRoads.length

      for (const [roadRow, roadCol] of adjacentRoads) {
        const key = `${roadRow}-${roadCol}`
        roadLoads[key] = (roadLoads[key] ?? 0) + distributedLoad
      }
    }
  }

  let trafficLoad = 0
  let trafficCapacity = 0
  let congestedRoads = 0

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (!ROAD_TYPES.has(cell.road.type)) {
        continue
      }

      const load = roadLoads[`${row}-${col}`] ?? 0
      const roadCapacity = cell.road.type === 'avenue' ? 18 : 8
      trafficLoad += load
      trafficCapacity += roadCapacity

      if (load > roadCapacity * 0.85) {
        congestedRoads += 1
      }
    }
  }

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (!cell.zone.type) {
        continue
      }

      const adjacentRoads = getNeighbors(row, col).filter(
        ([nextRow, nextCol]) => ROAD_TYPES.has(nextGrid[nextRow][nextCol].road.type)
      )

      if (adjacentRoads.length === 0) {
        cell.zone.traffic = 100
        continue
      }

      const congestion =
        adjacentRoads.reduce((total, [roadRow, roadCol]) => {
          const load = roadLoads[`${roadRow}-${roadCol}`] ?? 0
          const roadCapacity = nextGrid[roadRow][roadCol].road.type === 'avenue' ? 18 : 8
          return total + Math.min(100, Math.round((load / roadCapacity) * 100))
        }, 0) / adjacentRoads.length

      cell.zone.traffic = Math.round(congestion)
    }
  }

  return {
    grid: nextGrid,
    trafficLoad: Math.round(trafficLoad),
    trafficCapacity,
    congestedRoads,
    roadLoads
  }
}

function zoneGarbageDemand(cell) {
  if (cell.zone.type === 'residential') {
    return Math.max(1, Math.ceil(zoneResidentsCount(cell) / 6))
  }

  if (cell.zone.type === 'commercial') {
    return Math.max(2, Math.ceil(zoneCommercialJobs(cell) / 5))
  }

  if (cell.zone.type === 'industrial') {
    return Math.max(3, Math.ceil(zoneIndustrialJobs(cell) / 4))
  }

  return 0
}

function computeGarbageState(grid) {
  const nextGrid = cloneGrid(grid)
  const landfillRoads = new Set()
  const queue = []
  const serviceableZones = []
  const garbageCapacity = nextGrid.flat().reduce((total, cell) => {
    if (cell.service.type !== 'landfill' || !isServiceHead(cell)) {
      return total
    }

    return total + (serviceLevelConfig('landfill', cell.service.level)?.capacity ?? 0)
  }, 0)

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]
      cell.service.active = false

      if (cell.zone.type) {
        cell.zone.garbageServed = false
      }

      if (cell.service.type !== 'landfill' || !isServiceHead(cell)) {
        continue
      }

      const adjacentRoads = getNeighbors(row, col).filter(
        ([nextRow, nextCol]) => ROAD_TYPES.has(nextGrid[nextRow][nextCol].road.type)
      )

      if (adjacentRoads.length > 0) {
        cell.service.active = true
      }

      for (const [roadRow, roadCol] of adjacentRoads) {
        const key = `${roadRow}-${roadCol}`

        if (!landfillRoads.has(key)) {
          landfillRoads.add(key)
          queue.push([roadRow, roadCol])
        }
      }
    }
  }

  while (queue.length > 0) {
    const [row, col] = queue.shift()

    for (const [nextRow, nextCol] of getNeighbors(row, col)) {
      if (!ROAD_TYPES.has(nextGrid[nextRow][nextCol].road.type)) {
        continue
      }

      const key = `${nextRow}-${nextCol}`

      if (landfillRoads.has(key)) {
        continue
      }

      landfillRoads.add(key)
      queue.push([nextRow, nextCol])
    }
  }

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (!cell.zone.type || !cell.zone.roadAccess) {
        continue
      }

      const adjacentRoads = getNeighbors(row, col).filter(
        ([nextRow, nextCol]) => ROAD_TYPES.has(nextGrid[nextRow][nextCol].road.type)
      )

      if (!adjacentRoads.some(([roadRow, roadCol]) => landfillRoads.has(`${roadRow}-${roadCol}`))) {
        continue
      }

      serviceableZones.push({
        row,
        col,
        demand: zoneGarbageDemand(cell)
      })
    }
  }

  serviceableZones.sort((left, right) => left.demand - right.demand)

  let garbageUsage = 0
  let garbageServedBuildings = 0

  for (const zone of serviceableZones) {
    if (garbageUsage + zone.demand > garbageCapacity) {
      continue
    }

    garbageUsage += zone.demand
    nextGrid[zone.row][zone.col].zone.garbageServed = true
    garbageServedBuildings += 1
  }

  const totalZones = nextGrid.flat().filter((cell) => cell.zone.type).length

  return {
    grid: nextGrid,
    garbageUsage,
    garbageCapacity,
    garbageServedBuildings,
    garbageUnservedBuildings: Math.max(0, totalZones - garbageServedBuildings)
  }
}

function zoneEducationDemand(cell) {
  if (cell.zone.type === 'residential') {
    return Math.max(1, Math.ceil(zoneResidentsCount(cell) / 8))
  }

  if (cell.zone.type === 'commercial') {
    return Math.max(1, Math.ceil(zoneCommercialJobs(cell) / 7))
  }

  return 0
}

function computeEducationState(grid) {
  const nextGrid = cloneGrid(grid)
  const candidates = []
  const educationCapacity = nextGrid.flat().reduce((total, cell) => {
    if (cell.service.type !== 'school' || !isServiceHead(cell)) {
      return total
    }

    return total + (serviceLevelConfig('school', cell.service.level)?.capacity ?? 0)
  }, 0)

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (cell.zone.type) {
        cell.zone.educationServed = false
      }

      if (cell.service.type !== 'school' || !isServiceHead(cell)) {
        continue
      }

      cell.service.active = true
      const schoolConfig = serviceLevelConfig('school', cell.service.level)
      const schoolRadius = schoolConfig?.radius ?? 4

      for (let zoneRow = Math.max(0, row - schoolRadius); zoneRow <= Math.min(GRID_SIZE - 1, row + schoolRadius); zoneRow += 1) {
        for (let zoneCol = Math.max(0, col - schoolRadius); zoneCol <= Math.min(GRID_SIZE - 1, col + schoolRadius); zoneCol += 1) {
          const targetCell = nextGrid[zoneRow][zoneCol]

          if (!targetCell.zone.type || !['residential', 'commercial'].includes(targetCell.zone.type)) {
            continue
          }

          const distance = Math.abs(zoneRow - row) + Math.abs(zoneCol - col)

          if (distance > schoolRadius || !targetCell.zone.roadAccess) {
            continue
          }

          candidates.push({
            row: zoneRow,
            col: zoneCol,
            demand: zoneEducationDemand(targetCell),
            distance
          })
        }
      }
    }
  }

  candidates.sort((left, right) => {
    if (left.distance !== right.distance) {
      return left.distance - right.distance
    }

    return left.demand - right.demand
  })

  const servedKeys = new Set()
  let educationUsage = 0
  let educatedBuildings = 0

  for (const candidate of candidates) {
    const key = `${candidate.row}-${candidate.col}`

    if (servedKeys.has(key)) {
      continue
    }

    if (educationUsage + candidate.demand > educationCapacity) {
      continue
    }

    educationUsage += candidate.demand
    servedKeys.add(key)
    nextGrid[candidate.row][candidate.col].zone.educationServed = true
    educatedBuildings += 1
  }

  return {
    grid: nextGrid,
    educationUsage,
    educationCapacity,
    educatedBuildings
  }
}

function zoneHealthDemand(cell) {
  if (cell.zone.type === 'residential') {
    return Math.max(1, Math.ceil(zoneResidentsCount(cell) / 9))
  }

  if (cell.zone.type === 'commercial') {
    return Math.max(1, Math.ceil(zoneCommercialJobs(cell) / 12))
  }

  if (cell.zone.type === 'industrial') {
    return Math.max(2, Math.ceil(zoneIndustrialJobs(cell) / 11))
  }

  return 0
}

function computeHealthState(grid) {
  const nextGrid = cloneGrid(grid)
  const candidates = []
  const healthCapacity = nextGrid.flat().reduce((total, cell) => {
    if (cell.service.type !== 'clinic' || !isServiceHead(cell)) {
      return total
    }

    return total + (serviceLevelConfig('clinic', cell.service.level)?.capacity ?? 0)
  }, 0)

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (cell.zone.type) {
        cell.zone.healthServed = false
      }

      if (cell.service.type !== 'clinic' || !isServiceHead(cell)) {
        continue
      }

      cell.service.active = true
      const clinicConfig = serviceLevelConfig('clinic', cell.service.level)
      const clinicRadius = clinicConfig?.radius ?? 4

      for (let zoneRow = Math.max(0, row - clinicRadius); zoneRow <= Math.min(GRID_SIZE - 1, row + clinicRadius); zoneRow += 1) {
        for (let zoneCol = Math.max(0, col - clinicRadius); zoneCol <= Math.min(GRID_SIZE - 1, col + clinicRadius); zoneCol += 1) {
          const targetCell = nextGrid[zoneRow][zoneCol]

          if (!targetCell.zone.type || !targetCell.zone.roadAccess) {
            continue
          }

          const distance = Math.abs(zoneRow - row) + Math.abs(zoneCol - col)

          if (distance > clinicRadius) {
            continue
          }

          candidates.push({
            row: zoneRow,
            col: zoneCol,
            demand: zoneHealthDemand(targetCell),
            distance
          })
        }
      }
    }
  }

  candidates.sort((left, right) => {
    if (left.distance !== right.distance) {
      return left.distance - right.distance
    }

    return left.demand - right.demand
  })

  const servedKeys = new Set()
  let healthUsage = 0
  let healthyBuildings = 0

  for (const candidate of candidates) {
    const key = `${candidate.row}-${candidate.col}`

    if (servedKeys.has(key)) {
      continue
    }

    if (healthUsage + candidate.demand > healthCapacity) {
      continue
    }

    healthUsage += candidate.demand
    servedKeys.add(key)
    nextGrid[candidate.row][candidate.col].zone.healthServed = true
    healthyBuildings += 1
  }

  return {
    grid: nextGrid,
    healthUsage,
    healthCapacity,
    healthyBuildings
  }
}

function zoneSecurityDemand(cell) {
  if (cell.zone.type === 'residential') {
    return Math.max(1, Math.ceil(zoneResidentsCount(cell) / 12))
  }

  if (cell.zone.type === 'commercial') {
    return Math.max(2, Math.ceil(zoneCommercialJobs(cell) / 8))
  }

  if (cell.zone.type === 'industrial') {
    return Math.max(2, Math.ceil(zoneIndustrialJobs(cell) / 9))
  }

  return 0
}

function computeSecurityState(grid) {
  const nextGrid = cloneGrid(grid)
  const candidates = []
  const securityCapacity = nextGrid.flat().reduce((total, cell) => {
    if (cell.service.type !== 'police' || !isServiceHead(cell)) {
      return total
    }

    return total + (serviceLevelConfig('police', cell.service.level)?.capacity ?? 0)
  }, 0)

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (cell.zone.type) {
        cell.zone.securityServed = false
      }

      if (cell.service.type !== 'police' || !isServiceHead(cell)) {
        continue
      }

      cell.service.active = true
      const policeConfig = serviceLevelConfig('police', cell.service.level)
      const policeRadius = policeConfig?.radius ?? 4

      for (let zoneRow = Math.max(0, row - policeRadius); zoneRow <= Math.min(GRID_SIZE - 1, row + policeRadius); zoneRow += 1) {
        for (let zoneCol = Math.max(0, col - policeRadius); zoneCol <= Math.min(GRID_SIZE - 1, col + policeRadius); zoneCol += 1) {
          const targetCell = nextGrid[zoneRow][zoneCol]

          if (!targetCell.zone.type || !targetCell.zone.roadAccess) {
            continue
          }

          const distance = Math.abs(zoneRow - row) + Math.abs(zoneCol - col)

          if (distance > policeRadius) {
            continue
          }

          candidates.push({
            row: zoneRow,
            col: zoneCol,
            demand: zoneSecurityDemand(targetCell),
            distance
          })
        }
      }
    }
  }

  candidates.sort((left, right) => {
    if (left.distance !== right.distance) {
      return left.distance - right.distance
    }

    return left.demand - right.demand
  })

  const servedKeys = new Set()
  let securityUsage = 0
  let securedBuildings = 0

  for (const candidate of candidates) {
    const key = `${candidate.row}-${candidate.col}`

    if (servedKeys.has(key)) {
      continue
    }

    if (securityUsage + candidate.demand > securityCapacity) {
      continue
    }

    securityUsage += candidate.demand
    servedKeys.add(key)
    nextGrid[candidate.row][candidate.col].zone.securityServed = true
    securedBuildings += 1
  }

  return {
    grid: nextGrid,
    securityUsage,
    securityCapacity,
    securedBuildings
  }
}

function zoneFireDemand(cell) {
  if (cell.zone.type === 'residential') {
    return Math.max(1, Math.ceil(zoneResidentsCount(cell) / 10))
  }

  if (cell.zone.type === 'commercial') {
    return Math.max(1, Math.ceil(zoneCommercialJobs(cell) / 9))
  }

  if (cell.zone.type === 'industrial') {
    return Math.max(2, Math.ceil(zoneIndustrialJobs(cell) / 8))
  }

  return 0
}

function computeFireState(grid) {
  const nextGrid = cloneGrid(grid)
  const candidates = []
  const fireCapacity = nextGrid.flat().reduce((total, cell) => {
    if (cell.service.type !== 'fire' || !isServiceHead(cell)) {
      return total
    }

    return total + (serviceLevelConfig('fire', cell.service.level)?.capacity ?? 0)
  }, 0)

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (cell.zone.type) {
        cell.zone.fireServed = false
      }

      if (cell.service.type !== 'fire' || !isServiceHead(cell)) {
        continue
      }

      cell.service.active = true
      const fireConfig = serviceLevelConfig('fire', cell.service.level)
      const fireRadius = fireConfig?.radius ?? 4

      for (let zoneRow = Math.max(0, row - fireRadius); zoneRow <= Math.min(GRID_SIZE - 1, row + fireRadius); zoneRow += 1) {
        for (let zoneCol = Math.max(0, col - fireRadius); zoneCol <= Math.min(GRID_SIZE - 1, col + fireRadius); zoneCol += 1) {
          const targetCell = nextGrid[zoneRow][zoneCol]

          if (!targetCell.zone.type || !targetCell.zone.roadAccess) {
            continue
          }

          const distance = Math.abs(zoneRow - row) + Math.abs(zoneCol - col)

          if (distance > fireRadius) {
            continue
          }

          candidates.push({
            row: zoneRow,
            col: zoneCol,
            demand: zoneFireDemand(targetCell),
            distance
          })
        }
      }
    }
  }

  candidates.sort((left, right) => {
    if (left.distance !== right.distance) {
      return left.distance - right.distance
    }

    return left.demand - right.demand
  })

  const servedKeys = new Set()
  let fireUsage = 0
  let fireProtectedBuildings = 0

  for (const candidate of candidates) {
    const key = `${candidate.row}-${candidate.col}`

    if (servedKeys.has(key)) {
      continue
    }

    if (fireUsage + candidate.demand > fireCapacity) {
      continue
    }

    fireUsage += candidate.demand
    servedKeys.add(key)
    nextGrid[candidate.row][candidate.col].zone.fireServed = true
    fireProtectedBuildings += 1
  }

  let activeFires = 0

  for (const cell of nextGrid.flat()) {
    if (!cell.zone.type) {
      continue
    }

    let fireRisk = 8
    if (cell.zone.type === 'industrial') fireRisk += 24
    if (cell.zone.type === 'commercial') fireRisk += 10
    fireRisk += cell.zone.pollution * 0.22
    fireRisk += cell.zone.traffic * 0.06
    if (!cell.zone.fireServed) fireRisk += 18
    if (!cell.zone.watered) fireRisk += 10
    if (!cell.zone.roadAccess) fireRisk += 7
    if (cell.zone.onFire > 0) fireRisk += 25

    cell.zone.fireRisk = clamp(Math.round(fireRisk), 0, 100)

    if (cell.zone.onFire > 0) {
      activeFires += 1
    }
  }

  return {
    grid: nextGrid,
    fireUsage,
    fireCapacity,
    fireProtectedBuildings,
    activeFires
  }
}

function computePollutionState(grid) {
  const nextGrid = cloneGrid(grid)
  const pollutionMap = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0))

  function addPollutionSource(sourceRow, sourceCol, baseStrength, radius) {
    for (let row = Math.max(0, sourceRow - radius); row <= Math.min(GRID_SIZE - 1, sourceRow + radius); row += 1) {
      for (let col = Math.max(0, sourceCol - radius); col <= Math.min(GRID_SIZE - 1, sourceCol + radius); col += 1) {
        const distance = Math.abs(sourceRow - row) + Math.abs(sourceCol - col)

        if (distance > radius) {
          continue
        }

        const contribution = Math.max(0, baseStrength - distance * 9)
        pollutionMap[row][col] += contribution
      }
    }
  }

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (cell.zone.type === 'industrial') {
        addPollutionSource(row, col, 26 + cell.zone.development * 8, 6)
      }

      if (cell.service.type === 'landfill' && isServiceHead(cell)) {
        addPollutionSource(row, col, 16 + cell.service.level * 9, 4 + cell.service.level)
      }
    }
  }

  let pollutionTotal = 0
  let pollutedZones = 0
  let zoneCount = 0

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (!cell.zone.type) {
        continue
      }

      let pollution = Math.round(pollutionMap[row][col] * 0.45)

      if (cell.zone.type === 'industrial') {
        pollution = Math.max(pollution, 22 + cell.zone.development * 7)
      }

      if (cell.terrain.type === 'water') {
        pollution -= 6
      }

      cell.zone.pollution = clamp(pollution, 0, 100)
      pollutionTotal += cell.zone.pollution
      zoneCount += 1

      if (cell.zone.pollution >= 45) {
        pollutedZones += 1
      }
    }
  }

  return {
    grid: nextGrid,
    pollutionAverage: zoneCount > 0 ? Math.round(pollutionTotal / zoneCount) : 0,
    pollutedZones
  }
}

function computeLandValueState(grid) {
  const nextGrid = cloneGrid(grid)
  let totalLandValue = 0
  let zoneCount = 0
  let premiumZones = 0
  let depressedZones = 0

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (!cell.zone.type) {
        continue
      }

      let landValue = 34

      if (cell.zone.roadAccess) landValue += 8
      if (cell.zone.powered) landValue += 7
      if (cell.zone.watered) landValue += 8
      if (cell.zone.garbageServed) landValue += 5
      if (cell.zone.educationServed) landValue += 9
      if (cell.zone.healthServed) landValue += 8
      if (cell.zone.securityServed) landValue += 8
      if (cell.zone.type === 'commercial' && cell.zone.securityServed) landValue += 4
      if (cell.zone.type === 'residential' && cell.zone.educationServed) landValue += 4

      const nearWater = getNeighbors(row, col).some(([nextRow, nextCol]) => nextGrid[nextRow][nextCol].terrain.type === 'water')
      if (nearWater) {
        landValue += 6
      }

      landValue -= Math.round(cell.zone.traffic * 0.18)
      landValue -= Math.round(cell.zone.pollution * 0.42)

      if (!cell.zone.roadAccess) landValue -= 12
      if (!cell.zone.garbageServed) landValue -= 10
      if (!cell.zone.healthServed) landValue -= 6
      if (!cell.zone.securityServed) landValue -= 6

      if (cell.zone.type === 'industrial') {
        landValue -= 4
      }

      cell.zone.landValue = clamp(landValue, 0, 100)
      totalLandValue += cell.zone.landValue
      zoneCount += 1

      if (cell.zone.landValue >= 70) {
        premiumZones += 1
      }

      if (cell.zone.landValue <= 25) {
        depressedZones += 1
      }
    }
  }

  return {
    grid: nextGrid,
    landValueAverage: zoneCount > 0 ? Math.round(totalLandValue / zoneCount) : 50,
    premiumZones,
    depressedZones
  }
}

function computeAreaTierState(grid) {
  const nextGrid = cloneGrid(grid)
  const areaTiers = {
    popular: 0,
    consolidado: 0,
    nobre: 0
  }

  for (const cell of nextGrid.flat()) {
    if (!cell.zone.type) {
      continue
    }

    let tier = 'popular'

    if (cell.zone.landValue >= 70) {
      tier = 'nobre'
    } else if (cell.zone.landValue >= 38) {
      tier = 'consolidado'
    }

    cell.zone.areaTier = tier
    areaTiers[tier] += 1
  }

  return {
    grid: nextGrid,
    areaTiers
  }
}

function computeDecayState(grid, hoursElapsed = 0) {
  const nextGrid = cloneGrid(grid)
  let decayingZones = 0
  let abandonedZones = 0
  const timeFactor = hoursElapsed > 0 ? hoursElapsed / DECAY_BALANCE.hoursPerStep : 0

  for (const cell of nextGrid.flat()) {
    if (!cell.zone.type) {
      continue
    }

    if (timeFactor > 0) {
      let decayDelta = -DECAY_BALANCE.baseRecovery

      if (!cell.zone.roadAccess) decayDelta += DECAY_BALANCE.missingCoreService.roadAccess
      if (!cell.zone.powered) decayDelta += DECAY_BALANCE.missingCoreService.powered
      if (!cell.zone.watered) decayDelta += DECAY_BALANCE.missingCoreService.watered
      if (!cell.zone.garbageServed) decayDelta += DECAY_BALANCE.missingCoreService.garbageServed
      if (!cell.zone.healthServed) decayDelta += DECAY_BALANCE.missingCoverage.healthServed
      if (!cell.zone.securityServed) decayDelta += DECAY_BALANCE.missingCoverage.securityServed
      if (!cell.zone.fireServed) decayDelta += DECAY_BALANCE.missingCoverage.fireServed
      if (['residential', 'commercial'].includes(cell.zone.type) && !cell.zone.educationServed) {
        decayDelta += DECAY_BALANCE.missingCoverage.educationServed
      }
      if (cell.zone.pollution >= 45) decayDelta += DECAY_BALANCE.pollution.elevated
      if (cell.zone.pollution >= 70) decayDelta += DECAY_BALANCE.pollution.severe
      if (cell.zone.traffic >= 80) decayDelta += DECAY_BALANCE.traffic
      if (cell.zone.landValue <= 28) decayDelta += DECAY_BALANCE.landValue.low
      if (cell.zone.landValue <= 15) decayDelta += DECAY_BALANCE.landValue.critical
      if (cell.zone.onFire > 0) decayDelta += DECAY_BALANCE.firePenalty

      if (cell.zone.areaTier === 'nobre') decayDelta -= DECAY_BALANCE.areaTierRelief.nobre
      if (cell.zone.areaTier === 'consolidado') decayDelta -= DECAY_BALANCE.areaTierRelief.consolidado

      cell.zone.decay = clamp(cell.zone.decay + decayDelta * timeFactor, 0, 100)
    }

    if (cell.zone.decay >= DECAY_BALANCE.abandonThreshold && cell.zone.development <= 1) {
      cell.zone.abandoned = true
    } else if (
      cell.zone.decay <= DECAY_BALANCE.recoverThreshold &&
      cell.zone.roadAccess &&
      cell.zone.powered &&
      cell.zone.watered
    ) {
      cell.zone.abandoned = false
    }

    if (cell.zone.decay >= DECAY_BALANCE.decayingThreshold) {
      decayingZones += 1
    }

    if (cell.zone.abandoned) {
      abandonedZones += 1
    }
  }

  return {
    grid: nextGrid,
    decayingZones,
    abandonedZones
  }
}

function computeDemand(grid) {
  let residentialTiles = 0
  let commercialTiles = 0
  let industrialTiles = 0
  let population = 0
  let jobs = 0
  let servicedZones = 0
  let healthSupport = 0
  let securitySupport = 0
  let residentialPollution = 0
  let commercialPollution = 0
  let residentialValue = 0
  let commercialValue = 0
  let fireCoverage = 0
  let decayPressure = 0
  let nobleZones = 0

  for (const cell of grid.flat()) {
    if (!cell.zone.type) {
      continue
    }

    const residents = zoneResidentsCount(cell)
    const serviced = cell.zone.powered && cell.zone.watered && cell.zone.roadAccess && cell.zone.traffic < 90 && cell.zone.garbageServed
    const educationBonus = ['residential', 'commercial'].includes(cell.zone.type) && cell.zone.educationServed ? 1 : 0
    const healthBonus = cell.zone.healthServed ? 1 : 0
    const securityBonus = cell.zone.securityServed ? 1 : 0
    const fireBonus = cell.zone.fireServed ? 1 : 0

    healthSupport += healthBonus
    securitySupport += securityBonus
    fireCoverage += fireBonus
    decayPressure += cell.zone.decay
    if (cell.zone.areaTier === 'nobre') nobleZones += 1

    if (cell.zone.type === 'residential') {
      residentialTiles += 1
      population += residents
      residentialPollution += cell.zone.pollution
      residentialValue += cell.zone.landValue
    }

    if (cell.zone.type === 'commercial') {
      commercialTiles += 1
      jobs += serviced ? zoneCommercialJobs(cell) : Math.max(1, Math.ceil(zoneCommercialJobs(cell) * 0.4))
      commercialPollution += cell.zone.pollution
      commercialValue += cell.zone.landValue
    }

    if (cell.zone.type === 'industrial') {
      industrialTiles += 1
      jobs += serviced ? zoneIndustrialJobs(cell) : Math.max(2, Math.ceil(zoneIndustrialJobs(cell) * 0.45))
    }

    if (serviced || educationBonus || healthBonus || securityBonus) {
      servicedZones += 1
    }
  }

  const residentialPollutionAverage = residentialTiles > 0 ? residentialPollution / residentialTiles : 0
  const commercialPollutionAverage = commercialTiles > 0 ? commercialPollution / commercialTiles : 0
  const residentialValueAverage = residentialTiles > 0 ? residentialValue / residentialTiles : 50
  const commercialValueAverage = commercialTiles > 0 ? commercialValue / commercialTiles : 50
  const averageDecay = residentialTiles + commercialTiles + industrialTiles > 0
    ? decayPressure / (residentialTiles + commercialTiles + industrialTiles)
    : 0

  return {
    residential: clamp(
      50 + (jobs - population) * 4 - residentialTiles * 2 + servicedZones + healthSupport * 0.8
        + fireCoverage * 0.4 + nobleZones * 0.2
        + (residentialValueAverage - 50) * 0.7 - residentialPollutionAverage * 0.6 - averageDecay * 0.55,
      0,
      100
    ),
    commercial: clamp(
      45 + population * 1.6 - commercialTiles * 5 + servicedZones * 1.4 + securitySupport
        + fireCoverage * 0.35
        + (commercialValueAverage - 50) * 0.45 - commercialPollutionAverage * 0.3 - averageDecay * 0.35,
      0,
      100
    ),
    industrial: clamp(
      40 + population * 1.2 - industrialTiles * 4 - commercialTiles + securitySupport * 0.8
        + Math.max(0, residentialPollutionAverage - 12) * 0.12 - averageDecay * 0.28,
      0,
      100
    )
  }
}

function computeWeeklyFinances(grid, taxRates) {
  const projectedRevenueBySector = {
    residential: 0,
    commercial: 0,
    industrial: 0
  }
  const projectedExpenseByArea = {
    residential: 0,
    commercial: 0,
    industrial: 0,
    roads: 0,
    power: 0,
    water: 0,
    services: 0
  }

  for (const cell of grid.flat()) {
    if (cell.zone.type === 'residential') {
      const residents = zoneResidentsCount(cell)
      const landValueFactor = 0.7 + cell.zone.landValue / 100
      const occupancyFactor = cell.zone.abandoned ? 0.35 : 1
      projectedRevenueBySector.residential += Math.round(residents * taxRates.residential * 0.9 * landValueFactor * occupancyFactor)
      projectedExpenseByArea.residential += 2 + Math.ceil(zoneResidentsCount(cell) / 8)
    }

    if (cell.zone.type === 'commercial') {
      const landValueFactor = 0.75 + cell.zone.landValue / 120
      const occupancyFactor = cell.zone.abandoned ? 0.4 : 1
      projectedRevenueBySector.commercial += Math.round(zoneCommercialJobs(cell) * taxRates.commercial * 0.95 * landValueFactor * occupancyFactor)
      projectedExpenseByArea.commercial += 3 + Math.ceil(zoneCommercialJobs(cell) / 7)
    }

    if (cell.zone.type === 'industrial') {
      const productionFactor = 0.85 + Math.max(0, 60 - cell.zone.pollution) / 200
      const occupancyFactor = cell.zone.abandoned ? 0.45 : 1
      projectedRevenueBySector.industrial += Math.round(zoneIndustrialJobs(cell) * taxRates.industrial * 0.9 * productionFactor * occupancyFactor)
      projectedExpenseByArea.industrial += 4 + Math.ceil(zoneIndustrialJobs(cell) / 6)
    }

    if (cell.road.type === 'road') {
      projectedExpenseByArea.roads += 1
    }

    if (cell.road.type === 'avenue') {
      projectedExpenseByArea.roads += 3
    }

    if (cell.power.type === 'pole') {
      projectedExpenseByArea.power += 1
    }

    if (cell.power.type === 'line') {
      projectedExpenseByArea.power += 1
    }

    if (cell.power.type === 'hydro') {
      projectedExpenseByArea.power += 18
    }

    if (cell.water.type === 'pipe') {
      projectedExpenseByArea.water += 1
    }

    if (cell.water.type === 'pump') {
      projectedExpenseByArea.water += 14
    }

    if (cell.service.type === 'landfill' && isServiceHead(cell)) {
      projectedExpenseByArea.services += serviceLevelConfig('landfill', cell.service.level)?.upkeep ?? 0
    }

    if (cell.service.type === 'school' && isServiceHead(cell)) {
      projectedExpenseByArea.services += serviceLevelConfig('school', cell.service.level)?.upkeep ?? 0
    }

    if (cell.service.type === 'clinic' && isServiceHead(cell)) {
      projectedExpenseByArea.services += serviceLevelConfig('clinic', cell.service.level)?.upkeep ?? 0
    }

    if (cell.service.type === 'police' && isServiceHead(cell)) {
      projectedExpenseByArea.services += serviceLevelConfig('police', cell.service.level)?.upkeep ?? 0
    }

    if (cell.service.type === 'fire' && isServiceHead(cell)) {
      projectedExpenseByArea.services += serviceLevelConfig('fire', cell.service.level)?.upkeep ?? 0
    }
  }

  const weeklyRevenue = Object.values(projectedRevenueBySector).reduce((sum, value) => sum + value, 0)
  const weeklyExpenses = Object.values(projectedExpenseByArea).reduce((sum, value) => sum + value, 0)

  return {
    projectedRevenueBySector,
    projectedExpenseByArea,
    weeklyRevenue,
    weeklyExpenses,
    weeklyNet: weeklyRevenue - weeklyExpenses
  }
}

function simulateEconomy(grid, demand) {
  const nextGrid = cloneGrid(grid)
  let population = 0
  let jobs = 0

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const cell = nextGrid[row][col]

      if (!cell.zone.type) {
        continue
      }

      const serviced = cell.zone.powered && cell.zone.watered && cell.zone.roadAccess && cell.zone.garbageServed
      const zoneDemand = demand[cell.zone.type]
      const trafficReady = cell.zone.traffic < 85
      const educationReady = !['residential', 'commercial'].includes(cell.zone.type) || cell.zone.educationServed
      const pollutionReady = cell.zone.type === 'industrial' || cell.zone.pollution < 62
      const valueReady = cell.zone.landValue >= (cell.zone.type === 'residential' ? 30 : 24)
      const fireReady = cell.zone.fireServed && cell.zone.fireRisk < 78
      const stableEnough = !cell.zone.abandoned && cell.zone.decay < 72 && cell.zone.onFire <= 0
      let maxDevelopment = maxDevelopmentForDensity(cell.zone.plannedDensity)

      if (['residential', 'commercial'].includes(cell.zone.type) && !cell.zone.educationServed) {
        maxDevelopment = Math.min(maxDevelopment, 4)
      }

      if (cell.zone.type === 'residential' && !cell.zone.healthServed) {
        maxDevelopment = Math.min(maxDevelopment, 5)
      }

      if (cell.zone.type === 'commercial' && !cell.zone.securityServed) {
        maxDevelopment = Math.min(maxDevelopment, 5)
      }

      if (cell.zone.type === 'industrial' && !cell.zone.securityServed) {
        maxDevelopment = Math.min(maxDevelopment, 6)
      }

      if (cell.zone.pollution >= 78 && cell.zone.type !== 'industrial') {
        maxDevelopment = Math.min(maxDevelopment, 3)
      }

      if (cell.zone.landValue <= 20) {
        maxDevelopment = Math.min(maxDevelopment, 3)
      }

      if (cell.zone.decay >= 60) {
        maxDevelopment = Math.min(maxDevelopment, 2)
      }

      if (cell.zone.abandoned) {
        maxDevelopment = Math.min(maxDevelopment, 1)
      }

      if (serviced && trafficReady && educationReady && pollutionReady && valueReady && fireReady && stableEnough && zoneDemand >= 45) {
        cell.zone.development = Math.min(cell.zone.development + 1, maxDevelopment)
        if (cell.zone.development > 0) {
          cell.zone.abandoned = false
        }
      } else if ((!serviced || !trafficReady || !educationReady || !pollutionReady || !valueReady || !fireReady || !stableEnough) && cell.zone.development > 0 && zoneDemand < 40) {
        cell.zone.development = Math.max(cell.zone.development - 1, 0)
      } else if (cell.zone.development > maxDevelopment) {
        cell.zone.development = maxDevelopment
      }

      if (cell.zone.onFire > 0) {
        cell.zone.development = Math.max(0, cell.zone.development - 1)
      }

      if (cell.zone.type === 'residential') {
        population += zoneResidentsCount(cell)
      }

      if (cell.zone.type === 'commercial') {
        jobs += serviced ? zoneCommercialJobs(cell) : Math.max(1, Math.ceil(zoneCommercialJobs(cell) * 0.4))
      }

      if (cell.zone.type === 'industrial') {
        jobs += serviced ? zoneIndustrialJobs(cell) : Math.max(2, Math.ceil(zoneIndustrialJobs(cell) * 0.45))
      }
    }
  }

  return {
    grid: nextGrid,
    population,
    jobs
  }
}

function isLand(cell) {
  return cell.terrain.type === 'land'
}

function isWaterTerrain(cell) {
  return cell.terrain.type === 'water'
}

function canPlaceZone(cell) {
  return isLand(cell) && !cell.road.type && cell.power.type !== 'hydro' && cell.water.type !== 'pump' && !cell.service.type
}

function canPlaceRoad(cell) {
  return isLand(cell) && !cell.zone.type && cell.power.type !== 'hydro' && cell.water.type !== 'pump' && !cell.service.type
}

function canEditTerrainToWater(cell) {
  return isLand(cell) && !cell.zone.type && !cell.road.type && !cell.power.type && !cell.water.type && !cell.service.type
}

function canEditTerrainToLand(cell) {
  return isWaterTerrain(cell) && !cell.zone.type && !cell.road.type && !cell.power.type && !cell.water.type && !cell.service.type
}

function canPlacePower(tool, cell) {
  if (tool === 'hydro') {
    return isWaterTerrain(cell) && !cell.zone.type && !cell.road.type && !cell.power.type && !cell.water.type
  }

  return isLand(cell) && cell.power.type !== 'hydro' && !cell.zone.type && !cell.service.type
}

function canPlaceWater(tool, cell) {
  if (tool === 'pump') {
    return isWaterTerrain(cell) && !cell.zone.type && !cell.road.type && !cell.power.type && !cell.water.type
  }

  return cell.water.type !== 'pump' && !cell.zone.type && !cell.service.type
}

function canPlaceServiceAt(grid, row, col, tool) {
  const cell = grid[row]?.[col]
  const meta = serviceToolMeta(tool)

  if (!cell || !meta) {
    return { valid: false }
  }

  let rootRow = row
  let rootCol = col
  let targetLevel = meta.level
  const serviceType = meta.baseType

  if (cell.service.type) {
    if (cell.service.type !== serviceType) {
      return { valid: false }
    }

    const root = resolveServiceRoot(cell, row, col)
    rootRow = root.row
    rootCol = root.col

    if (targetLevel <= cell.service.level || targetLevel > maxServiceLevel(serviceType)) {
      return { valid: false }
    }
  }

  for (const footprintCell of serviceCellsAt(serviceType, targetLevel, rootRow, rootCol)) {
    if (!inBounds(footprintCell.row, footprintCell.col)) {
      return { valid: false }
    }

    const targetCell = grid[footprintCell.row][footprintCell.col]
    const sameService = targetCell.service.type === serviceType &&
      (targetCell.service.rootRow ?? footprintCell.row) === rootRow &&
      (targetCell.service.rootCol ?? footprintCell.col) === rootCol

    if (!isLand(targetCell) || targetCell.zone.type || targetCell.road.type || targetCell.power.type || targetCell.water.type) {
      return { valid: false }
    }

    if (targetCell.service.type && !sameService) {
      return { valid: false }
    }
  }

  return {
    valid: true,
    rootRow,
    rootCol,
    level: targetLevel,
    serviceType
  }
}

function toolCostAt(tool, cell) {
  const zoneMeta = zoneToolMeta(tool)
  const serviceMeta = serviceToolMeta(tool)

  if (zoneMeta) {
    return ZONE_TOOL_COSTS[zoneMeta.baseType][zoneMeta.densityAlias]
  }

  if (!serviceMeta) {
    return TILE_COSTS[tool] ?? 0
  }

  if (cell.service.type === serviceMeta.baseType && cell.service.level > 0) {
    const upgradeCost = serviceUpgradeCost(serviceMeta.baseType, cell.service.level, serviceMeta.level)
    return upgradeCost > 0 ? upgradeCost : Number.POSITIVE_INFINITY
  }

  return serviceBuildCost(serviceMeta.baseType, serviceMeta.level)
}

function clearServiceFootprint(grid, row, col) {
  const cell = grid[row]?.[col]

  if (!cell?.service.type) {
    return
  }

  const root = resolveServiceRoot(cell, row, col)
  const rootCell = grid[root.row]?.[root.col]
  const type = rootCell?.service.type ?? cell.service.type
  const level = rootCell?.service.level ?? cell.service.level

  for (const footprintCell of serviceCellsAt(type, level, root.row, root.col)) {
    if (!inBounds(footprintCell.row, footprintCell.col)) {
      continue
    }

    grid[footprintCell.row][footprintCell.col].service = createService()
  }
}

function speedById(speedId) {
  return TIME_SPEEDS.find((speed) => speed.id === speedId) ?? TIME_SPEEDS[1]
}

function formatClock(totalHours) {
  const totalDays = Math.floor(totalHours / HOURS_PER_DAY)
  const hour = totalHours % HOURS_PER_DAY
  const year = START_YEAR + Math.floor(totalDays / (MONTH_LENGTH * 12))
  const month = (Math.floor(totalDays / MONTH_LENGTH) % 12) + 1
  const day = (totalDays % MONTH_LENGTH) + 1

  return {
    year,
    month,
    day,
    hour,
    hourLabel: `${String(hour).padStart(2, '0')}:00`,
    dateLabel: `Dia ${day}  Mes ${month}  Ano ${year}`
  }
}

function terrainLabel(cell) {
  return cell.terrain.type === 'water' ? 'Agua' : 'Terra'
}

function zoneLabel(type) {
  return {
    residential: 'Residencial',
    commercial: 'Comercial',
    industrial: 'Industrial'
  }[type] ?? 'Vazio'
}

function serviceLabel(type) {
  return serviceLevelConfig(type, 1)?.label ?? 'Nenhum'
}

function serviceLevelLabel(service) {
  if (!service?.type || !service?.level) {
    return 'Nenhum'
  }

  return serviceLevelConfig(service.type, service.level)?.label ?? serviceLabel(service.type)
}

function servicePlacementLabel(tool) {
  const meta = serviceToolMeta(tool)
  const serviceId = meta?.baseType ?? tool

  return {
    landfill: 'Limpeza urbana',
    school: 'Escola',
    clinic: 'Saude',
    police: 'Seguranca',
    fire: 'Bombeiros'
  }[serviceId] ?? 'Servico urbano'
}

function terrainToolLabel(tool) {
  return {
    'terrain-water': 'Agua',
    'terrain-land': 'Terra'
  }[tool] ?? 'Terreno'
}

function roadLabel(type) {
  return {
    road: 'Rua',
    avenue: 'Avenida'
  }[type] ?? 'Via'
}

function visibilityLayerLabel(layerId) {
  return {
    zone: 'zonas',
    road: 'ruas',
    service: 'servicos',
    power: 'energia',
    water: 'agua',
    traffic: 'fluxo de transito',
    indicators: 'marcadores'
  }[layerId] ?? layerId
}

function rectangleCells(start, end) {
  const minRow = Math.min(start.row, end.row)
  const maxRow = Math.max(start.row, end.row)
  const minCol = Math.min(start.col, end.col)
  const maxCol = Math.max(start.col, end.col)
  const cells = []

  for (let row = minRow; row <= maxRow; row += 1) {
    for (let col = minCol; col <= maxCol; col += 1) {
      cells.push({ row, col })
    }
  }

  return cells
}

function lineCells(start, end) {
  const cells = []
  let row = start.row
  let col = start.col

  cells.push({ row, col })

  while (row !== end.row) {
    row += end.row > row ? 1 : -1
    cells.push({ row, col })
  }

  while (col !== end.col) {
    col += end.col > col ? 1 : -1
    cells.push({ row, col })
  }

  return cells
}

function cellsForTool(tool, start, end) {
  if (isZoneTool(tool) || tool === 'bulldoze' || tool === 'terrain-water' || tool === 'terrain-land') {
    return rectangleCells(start, end)
  }

  if (isServiceTool(tool)) {
    return [start]
  }

  return lineCells(start, end)
}

function weekNumber(totalHours) {
  return Math.floor(totalHours / HOURS_PER_WEEK)
}

function weeklyClockDetails(totalHours) {
  const hoursIntoWeek = totalHours % HOURS_PER_WEEK
  const hoursRemaining = (HOURS_PER_WEEK - hoursIntoWeek) % HOURS_PER_WEEK

  return {
    week: weekNumber(totalHours) + 1,
    hoursIntoWeek,
    hoursRemaining
  }
}

function serializeState(payload) {
  return JSON.stringify(payload)
}

function parseSavedState(raw) {
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function useGame() {
  const grid = ref(createGrid())
  const selectedTool = ref('residential-low')
  const selectedLayer = ref('all')
  const selectedOverlay = ref('none')
  const selectedSpeed = ref('paused')
  const layerVisibility = ref({ ...DEFAULT_LAYER_VISIBILITY })
  const hoveredTile = ref(null)
  const inspectedTile = ref(null)
  const poweredTiles = ref({})
  const roadLoads = ref({})
  const wateredTiles = ref({})
  const heatmaps = ref(createHeatmapStore())
  const statusMessage = ref('Defina a cidade, escolha a dificuldade e inicie a partida.')
  const money = ref(startingMoneyForDifficulty('normal'))
  const taxRates = ref(createTaxRates())
  const stats = ref(createStats())
  const clock = ref(createClock())
  const dragSelection = ref(null)
  const history = ref([])
  const cityName = ref('')
  const mayorName = ref('')
  const difficulty = ref('normal')
  const gameStarted = ref(false)
  const soundEnabled = ref(true)
  const hasSave = ref(false)
  const activeSoundContext = ref(null)

  let timerId = null
  let lastPaintKey = null

  function ensureAudioContext() {
    if (typeof window === 'undefined' || typeof window.AudioContext === 'undefined') {
      return null
    }

    if (!activeSoundContext.value) {
      activeSoundContext.value = new window.AudioContext()
    }

    if (activeSoundContext.value.state === 'suspended') {
      activeSoundContext.value.resume().catch(() => {})
    }

    return activeSoundContext.value
  }

  function playTone(kind = 'build') {
    if (!soundEnabled.value) {
      return
    }

    const context = ensureAudioContext()

    if (!context) {
      return
    }

    const palette = {
      build: { frequency: 520, duration: 0.08, type: 'square' },
      bulldoze: { frequency: 180, duration: 0.12, type: 'sawtooth' },
      save: { frequency: 660, duration: 0.08, type: 'triangle' },
      load: { frequency: 430, duration: 0.1, type: 'triangle' },
      fire: { frequency: 220, duration: 0.18, type: 'sawtooth' }
    }[kind] ?? { frequency: 480, duration: 0.08, type: 'square' }

    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = palette.type
    oscillator.frequency.value = palette.frequency
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.04, context.currentTime + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + palette.duration)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + palette.duration)
  }

  function updateSaveAvailability() {
    if (typeof window === 'undefined') {
      hasSave.value = false
      return
    }

    hasSave.value = Boolean(window.localStorage.getItem(SAVE_STORAGE_KEY))
  }

  function saveGame() {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem(SAVE_STORAGE_KEY, serializeState({
      grid: grid.value,
      money: money.value,
      taxRates: taxRates.value,
      clock: clock.value,
      history: history.value,
      selectedTool: selectedTool.value,
      selectedLayer: selectedLayer.value,
      selectedOverlay: selectedOverlay.value,
      selectedSpeed: selectedSpeed.value,
      layerVisibility: layerVisibility.value,
      soundEnabled: soundEnabled.value,
      cityName: cityName.value,
      mayorName: mayorName.value,
      difficulty: difficulty.value,
      gameStarted: gameStarted.value
    }))
    updateSaveAvailability()
    playTone('save')
    statusMessage.value = 'Cidade salva localmente.'
  }

  function loadGame() {
    if (typeof window === 'undefined') {
      return
    }

    const payload = parseSavedState(window.localStorage.getItem(SAVE_STORAGE_KEY))

    if (!payload?.grid) {
      statusMessage.value = 'Nenhum save encontrado.'
      updateSaveAvailability()
      return
    }

    grid.value = payload.grid
    money.value = Number(payload.money ?? INITIAL_MONEY)
    taxRates.value = { ...createTaxRates(), ...(payload.taxRates ?? {}) }
    clock.value = payload.clock?.totalHours != null ? createClock(payload.clock.totalHours) : createClock()
    history.value = Array.isArray(payload.history) ? payload.history : []
    selectedTool.value = payload.selectedTool ?? selectedTool.value
    selectedLayer.value = payload.selectedLayer ?? selectedLayer.value
    selectedOverlay.value = payload.selectedOverlay ?? selectedOverlay.value
    selectedSpeed.value = payload.selectedSpeed ?? selectedSpeed.value
    layerVisibility.value = { ...DEFAULT_LAYER_VISIBILITY, ...(payload.layerVisibility ?? {}) }
    soundEnabled.value = payload.soundEnabled ?? soundEnabled.value
    cityName.value = payload.cityName ?? cityName.value
    mayorName.value = payload.mayorName ?? mayorName.value
    difficulty.value = payload.difficulty ?? difficulty.value
    gameStarted.value = payload.gameStarted ?? true
    hoveredTile.value = null
    inspectedTile.value = null
    lastPaintKey = null
    refreshSimulation(grid.value)
    updateSaveAvailability()
    playTone('load')
    statusMessage.value = 'Cidade carregada.'
  }

  function toggleSound() {
    soundEnabled.value = !soundEnabled.value
    statusMessage.value = soundEnabled.value ? 'Som ambiente ligado.' : 'Som ambiente desligado.'
  }

  function advanceIncidents(nextGrid, hoursElapsed) {
    const month = formatClock(clock.value.totalHours).month
    const drySeason = month >= 5 && month <= 9
    let newFires = 0

    for (const cell of nextGrid.flat()) {
      if (!cell.zone.type) {
        continue
      }

      if (cell.zone.onFire > 0) {
        const suppression = cell.zone.fireServed ? 2 : 1
        cell.zone.onFire = Math.max(0, cell.zone.onFire - suppression * hoursElapsed)
        cell.zone.decay = clamp(cell.zone.decay + 6 * hoursElapsed, 0, 100)
        continue
      }

      const ignitionChance = (
        cell.zone.fireRisk * 0.00035 +
        (drySeason ? 0.002 : 0) +
        (cell.zone.type === 'industrial' ? 0.0025 : 0)
      ) * hoursElapsed

      if (Math.random() < ignitionChance) {
        cell.zone.onFire = drySeason ? 10 : 8
        cell.zone.decay = clamp(cell.zone.decay + 12, 0, 100)
        newFires += 1
      }
    }

    if (newFires > 0) {
      playTone('fire')
    }
  }

  function placementPreviewAt(row, col, tool = selectedTool.value) {
    const cell = grid.value[row]?.[col]

    if (!cell) {
      return { valid: false, reason: 'Fora do mapa.' }
    }

    if (tool === 'bulldoze') {
      const occupied = getVisibleType(cell) !== 'empty' || cell.water.type || cell.power.type || cell.road.type || cell.zone.type || cell.service.type
      return {
        valid: occupied,
        reason: occupied ? 'Pode demolir.' : 'Nada para demolir.'
      }
    }

    if (tool === 'inspect') {
      return {
        valid: true,
        reason: 'Clique para fixar a inspecao deste tile.'
      }
    }

    const contextualCost = toolCostAt(tool, cell)

    if (!Number.isFinite(contextualCost)) {
      return { valid: false, reason: 'Estrutura ja esta no nivel maximo.' }
    }

    if (money.value < contextualCost) {
      return { valid: false, reason: 'Dinheiro insuficiente.' }
    }

    if (isZoneTool(tool)) {
      if (!canPlaceZone(cell)) {
        return { valid: false, reason: 'Zona exige terra livre, sem rua, aterro, bomba ou hidroeletrica.' }
      }

      const meta = zoneToolMeta(tool)
      const sameZone = cell.zone.type === meta.baseType && cell.zone.plannedDensity === meta.densityLevel
      return { valid: !sameZone, reason: sameZone ? 'Esse zoneamento ja existe aqui.' : `Pode construir ${zoneLabel(meta.baseType)} ${plannedDensityLabel(meta.densityLevel).toLowerCase()}.` }
    }

    if (tool === 'terrain-water') {
      if (!canEditTerrainToWater(cell)) {
        return { valid: false, reason: 'So e possivel abrir agua em terra livre, sem estruturas.' }
      }

      return { valid: true, reason: 'Pode transformar este tile em agua.' }
    }

    if (tool === 'terrain-land') {
      if (!canEditTerrainToLand(cell)) {
        return { valid: false, reason: 'So e possivel aterrar agua livre, sem estruturas.' }
      }

      return { valid: true, reason: 'Pode transformar este tile em terra.' }
    }

    if (tool === 'road' || tool === 'avenue') {
      if (!canPlaceRoad(cell)) {
        return { valid: false, reason: 'Rua exige terra firme e sem conflito com zona, aterro, bomba ou hidroeletrica.' }
      }

      return {
        valid: cell.road.type !== tool,
        reason: cell.road.type === tool ? `${roadLabel(tool)} ja existe aqui.` : `Pode construir ${roadLabel(tool).toLowerCase()}.`
      }
    }

    if (POWER_TYPES.has(tool)) {
      if (tool === 'hydro' && !isWaterTerrain(cell)) {
        return { valid: false, reason: 'Hidrel\u00E9trica precisa de rio ou lago.' }
      }

      if (!canPlacePower(tool, cell)) {
        return { valid: false, reason: 'Rede eletrica nao pode conflitar com zona ou estrutura especial.' }
      }

      return { valid: cell.power.type !== tool, reason: cell.power.type === tool ? 'Estrutura eletrica ja existe aqui.' : 'Pode construir infraestrutura eletrica.' }
    }

    if (WATER_TYPES.has(tool)) {
      if (tool === 'pump' && !isWaterTerrain(cell)) {
        return { valid: false, reason: 'Bomba d\u2019\u00E1gua precisa de rio ou lago.' }
      }

      if (!canPlaceWater(tool, cell)) {
        return { valid: false, reason: 'Infraestrutura de agua nao pode conflitar com zona ou bomba existente.' }
      }

      return { valid: cell.water.type !== tool, reason: cell.water.type === tool ? 'Infraestrutura de agua ja existe aqui.' : 'Pode construir infraestrutura de agua.' }
    }

    if (isServiceTool(tool)) {
      const placement = canPlaceServiceAt(grid.value, row, col, tool)
      const meta = serviceToolMeta(tool)

      if (!placement.valid) {
        return {
          valid: false,
          reason: `${servicePlacementLabel(tool)} exige area livre e compatibilidade com o proximo nivel.`
        }
      }

      if (cell.service.type === meta.baseType && cell.service.level > 0) {
        return {
          valid: true,
          reason: `Pode evoluir para ${serviceLevelConfig(meta.baseType, placement.level)?.label}.`
        }
      }

      return {
        valid: true,
        reason: `Pode construir ${serviceLevelConfig(meta.baseType, meta.level)?.label} (${serviceLevelConfig(meta.baseType, meta.level)?.width}x${serviceLevelConfig(meta.baseType, meta.level)?.height}).`
      }
    }

    return { valid: false, reason: 'Ferramenta sem regra de preview.' }
  }

  function pushHistoryEntry(nextStats) {
    history.value = [
      ...history.value,
      createHistoryPoint(clock.value.totalHours, nextStats)
    ].slice(-24)
  }

  function refreshSimulation(nextGrid, options = {}) {
    const { hoursElapsed = 0, recordHistory = false } = options
    const powerState = computePowerState(nextGrid)
    const waterState = computeWaterState(powerState.grid)
    const accessState = computeRoadAccessState(waterState.grid)
    const trafficState = computeTrafficState(accessState.grid)
    const garbageState = computeGarbageState(trafficState.grid)
    const educationState = computeEducationState(garbageState.grid)
    const healthState = computeHealthState(educationState.grid)
    const securityState = computeSecurityState(healthState.grid)
    const fireState = computeFireState(securityState.grid)
    const pollutionState = computePollutionState(fireState.grid)
    const landValueState = computeLandValueState(pollutionState.grid)
    const areaTierState = computeAreaTierState(landValueState.grid)
    const decayState = computeDecayState(areaTierState.grid, hoursElapsed)
    const demand = computeDemand(decayState.grid)
    const economy = simulateEconomy(decayState.grid, demand)
    const weeklyFinance = computeWeeklyFinances(economy.grid, taxRates.value)

    grid.value = economy.grid
    poweredTiles.value = Object.fromEntries(
      [...powerState.poweredNetwork].map((key) => [key, true])
    )
    roadLoads.value = Object.fromEntries(
      Object.entries(trafficState.roadLoads).map(([key, value]) => [key, Math.round(value * 10) / 10])
    )
    wateredTiles.value = Object.fromEntries(
      [...waterState.suppliedNetwork].map((key) => [key, true])
    )
    heatmaps.value = buildHeatmapStore(economy.grid, roadLoads.value)
    const nextStats = {
      population: economy.population,
      money: money.value,
      powerUsage: powerState.powerUsage,
      powerCapacity: powerState.powerCapacity,
      poweredBuildings: powerState.poweredBuildings,
      waterUsage: waterState.waterUsage,
      waterCapacity: waterState.waterCapacity,
      wateredBuildings: waterState.wateredBuildings,
      jobs: economy.jobs,
      roadConnectedBuildings: accessState.roadConnectedBuildings,
      trafficLoad: trafficState.trafficLoad,
      trafficCapacity: trafficState.trafficCapacity,
      congestedRoads: trafficState.congestedRoads,
      garbageUsage: garbageState.garbageUsage,
      garbageCapacity: garbageState.garbageCapacity,
      garbageServedBuildings: garbageState.garbageServedBuildings,
      garbageUnservedBuildings: garbageState.garbageUnservedBuildings,
      educationUsage: educationState.educationUsage,
      educationCapacity: educationState.educationCapacity,
      educatedBuildings: educationState.educatedBuildings,
      healthUsage: healthState.healthUsage,
      healthCapacity: healthState.healthCapacity,
      healthyBuildings: healthState.healthyBuildings,
      securityUsage: securityState.securityUsage,
      securityCapacity: securityState.securityCapacity,
      securedBuildings: securityState.securedBuildings,
      fireUsage: fireState.fireUsage,
      fireCapacity: fireState.fireCapacity,
      fireProtectedBuildings: fireState.fireProtectedBuildings,
      activeFires: fireState.activeFires,
      pollutionAverage: pollutionState.pollutionAverage,
      pollutedZones: pollutionState.pollutedZones,
      landValueAverage: landValueState.landValueAverage,
      premiumZones: landValueState.premiumZones,
      depressedZones: landValueState.depressedZones,
      decayingZones: decayState.decayingZones,
      abandonedZones: decayState.abandonedZones,
      areaTiers: areaTierState.areaTiers,
      weeklyRevenue: weeklyFinance.weeklyRevenue,
      weeklyExpenses: weeklyFinance.weeklyExpenses,
      weeklyNet: weeklyFinance.weeklyNet,
      projectedRevenueBySector: weeklyFinance.projectedRevenueBySector,
      projectedExpenseByArea: weeklyFinance.projectedExpenseByArea,
      demand
    }
    stats.value = nextStats

    if (recordHistory) {
      pushHistoryEntry(nextStats)
    }
  }

  function setHoveredTile(tile) {
    hoveredTile.value = tile

    if (!tile) {
      lastPaintKey = null
    }
  }

  function inspectTile(tile) {
    if (
      tile &&
      inspectedTile.value &&
      inspectedTile.value.row === tile.row &&
      inspectedTile.value.col === tile.col
    ) {
      inspectedTile.value = null
      statusMessage.value = 'Inspecao limpa.'
      return
    }

    inspectedTile.value = tile
    if (tile) {
      statusMessage.value = `Inspecionando tile ${tile.row + 1}:${tile.col + 1}.`
    } else {
      statusMessage.value = 'Inspecao limpa.'
    }
  }

  function selectTool(toolId) {
    selectedTool.value = toolId
    const label = TOOLS.find((tool) => tool.id === toolId)?.label
    statusMessage.value = `Ferramenta ativa: ${label}.`
  }

  function setSelectedLayer(layerId) {
    selectedLayer.value = layerId
    const label = LAYERS.find((layer) => layer.id === layerId)?.label
    statusMessage.value = `Visualizacao da camada: ${label}.`
  }

  function setSelectedOverlay(overlayId) {
    selectedOverlay.value = overlayId
    const label = OVERLAY_MODES.find((overlay) => overlay.id === overlayId)?.label
    statusMessage.value = overlayId === 'none'
      ? 'Mapa tematico ocultado.'
      : `Mapa tematico ativo: ${label}.`
  }

  function toggleLayerVisibility(layerId) {
    if (!(layerId in layerVisibility.value)) {
      return
    }

    layerVisibility.value = {
      ...layerVisibility.value,
      [layerId]: !layerVisibility.value[layerId]
    }

    const label = visibilityLayerLabel(layerId)
    statusMessage.value = layerVisibility.value[layerId]
      ? `Camada de ${label} exibida.`
      : `Camada de ${label} ocultada.`
  }

  function setSpeed(speedId) {
    selectedSpeed.value = speedId
    const speed = speedById(speedId)
    statusMessage.value = speed.hoursPerTick === 0
      ? 'Tempo pausado.'
      : `Velocidade ajustada para ${speed.label}.`
  }

  function setTaxRate(sector, value) {
    if (!(sector in taxRates.value)) {
      return
    }

    taxRates.value = {
      ...taxRates.value,
      [sector]: clamp(Number(value), 0, 20)
    }
    refreshSimulation(grid.value)
    statusMessage.value = `Imposto de ${zoneLabel(sector)} ajustado para ${taxRates.value[sector]}%.`
  }

  function resetGame() {
    grid.value = createGrid()
    money.value = startingMoneyForDifficulty(difficulty.value)
    clock.value = createClock()
    poweredTiles.value = {}
    roadLoads.value = {}
    wateredTiles.value = {}
    heatmaps.value = createHeatmapStore()
    hoveredTile.value = null
    inspectedTile.value = null
    history.value = []
    lastPaintKey = null
    refreshSimulation(grid.value, { recordHistory: true })
    updateSaveAvailability()
    statusMessage.value = `Novo mapa gerado para ${cityName.value || 'a cidade'}.`
  }

  function startGame(setup) {
    cityName.value = (setup.cityName || '').trim()
    mayorName.value = (setup.mayorName || '').trim()
    difficulty.value = setup.difficulty || 'normal'
    gameStarted.value = true
    selectedSpeed.value = 'paused'
    resetGame()
    statusMessage.value = `Cidade ${cityName.value} fundada sob a gestão de ${mayorName.value}.`
  }

  function applyBulldoze(nextGrid, row, col) {
    const cell = nextGrid[row][col]

    if (cell.service.type) {
      clearServiceFootprint(nextGrid, row, col)
      return
    }

    cell.zone = createZone()
    cell.road = { type: null }
    cell.power = createPower()
    cell.water = createWater()
    cell.service = createService()
  }

  function applyZone(tool, cell) {
    const meta = zoneToolMeta(tool)

    if (!meta) {
      return false
    }

    if (!canPlaceZone(cell)) {
      statusMessage.value = 'Zonas nao podem ficar sobre agua, rua, aterro, Bomba d\u2019\u00E1gua ou hidroeletrica.'
      return false
    }

    if (cell.zone.type === meta.baseType && cell.zone.plannedDensity === meta.densityLevel) {
      return false
    }

    cell.zone = createZone(
      meta.baseType,
      Math.min(cell.zone.development, maxDevelopmentForDensity(meta.densityLevel)),
      meta.densityLevel,
      false,
      false,
      false
    )
    return true
  }

  function applyRoad(tool, cell) {
    if (!canPlaceRoad(cell)) {
      statusMessage.value = 'A rua precisa de terra firme e uma celula sem zona, aterro, Bomba d\u2019\u00E1gua ou hidroeletrica.'
      return false
    }

    if (cell.road.type === tool) {
      return false
    }

    cell.road = { type: tool }
    return true
  }

  function applyTerrain(tool, cell) {
    if (tool === 'terrain-water') {
      if (!canEditTerrainToWater(cell)) {
        statusMessage.value = 'So e possivel abrir agua em terra livre, sem zonas, vias ou redes.'
        return false
      }

      cell.terrain = createTerrain('water')
      return true
    }

    if (tool === 'terrain-land') {
      if (!canEditTerrainToLand(cell)) {
        statusMessage.value = 'So e possivel aterrar agua livre, sem estruturas.'
        return false
      }

      cell.terrain = createTerrain('land')
      return true
    }

    return false
  }

  function applyPower(tool, cell) {
    if (tool === 'hydro' && !isWaterTerrain(cell)) {
      statusMessage.value = 'A hidroeletrica precisa ser colocada sobre um rio ou lago.'
      return false
    }

    if (!canPlacePower(tool, cell)) {
      statusMessage.value = 'A camada eletrica nao pode ocupar zona e a hidroeletrica exige agua livre.'
      return false
    }

    if (cell.power.type === tool) {
      return false
    }

    cell.power = createPower(tool, false)

    if (tool === 'hydro') {
      cell.road = { type: null }
      cell.water = createWater()
    }

    return true
  }

  function applyWater(tool, cell) {
    if (tool === 'pump' && !isWaterTerrain(cell)) {
      statusMessage.value = 'A Bomba d\u2019\u00E1gua precisa ser colocada sobre um rio ou lago.'
      return false
    }

    if (!canPlaceWater(tool, cell)) {
      statusMessage.value = 'A camada de agua nao pode ocupar zona nem substituir uma bomba existente.'
      return false
    }

    if (cell.water.type === tool) {
      return false
    }

    cell.water.type = tool
    cell.water.supplied = false

    if (tool === 'pump') {
      cell.road = { type: null }
    }

    return true
  }

  function applyService(nextGrid, row, col, tool) {
    const placement = canPlaceServiceAt(nextGrid, row, col, tool)
    const meta = serviceToolMeta(tool)

    if (!placement.valid) {
      statusMessage.value = `${servicePlacementLabel(tool)} precisa de terra livre, sem zona ou outras estruturas.`
      return false
    }

    if (grid.value[placement.rootRow][placement.rootCol].service.type) {
      clearServiceFootprint(nextGrid, placement.rootRow, placement.rootCol)
    }

    for (const footprintCell of serviceCellsAt(meta.baseType, placement.level, placement.rootRow, placement.rootCol)) {
      nextGrid[footprintCell.row][footprintCell.col].service = createService(
        meta.baseType,
        false,
        placement.level,
        placement.rootRow,
        placement.rootCol,
        footprintCell.part
      )
    }

    return true
  }

  function applyTool({ row, col, drag }) {
    const key = `${row}-${col}`

    if (drag && lastPaintKey === key) {
      return
    }

    lastPaintKey = key

    const nextGrid = cloneGrid(grid.value)
    const cell = nextGrid[row][col]
    const tool = selectedTool.value

    if (tool === 'bulldoze') {
      if (getVisibleType(cell) !== 'empty' || cell.water.type || cell.power.type || cell.road.type || cell.zone.type || cell.service.type) {
        applyBulldoze(nextGrid, row, col)
        playTone('bulldoze')
        statusMessage.value = `Terreno liberado em ${row + 1}:${col + 1}.`
        refreshSimulation(nextGrid)
      }
      return
    }

    const cost = toolCostAt(tool, cell)

    if (!Number.isFinite(cost)) {
      statusMessage.value = 'Essa estrutura ja esta no nivel maximo.'
      return
    }

    if (money.value < cost) {
      statusMessage.value = 'Dinheiro insuficiente para essa construcao.'
      return
    }

    let changed = false

    if (isZoneTool(tool)) {
      changed = applyZone(tool, cell)
    } else if (tool === 'terrain-water' || tool === 'terrain-land') {
      changed = applyTerrain(tool, cell)
    } else if (ROAD_TYPES.has(tool)) {
      changed = applyRoad(tool, cell)
    } else if (POWER_TYPES.has(tool)) {
      changed = applyPower(tool, cell)
    } else if (WATER_TYPES.has(tool)) {
      changed = applyWater(tool, cell)
    } else if (isServiceTool(tool)) {
      changed = applyService(nextGrid, row, col, tool)
    }

    if (!changed) {
      return
    }

    money.value -= cost
    playTone('build')
    const label = isServiceTool(tool) ? serviceLevelLabel(cell.service) : TOOLS.find((item) => item.id === tool)?.label
    statusMessage.value = `Construido: ${label} em ${row + 1}:${col + 1}.`
    refreshSimulation(nextGrid)
  }

  function beginPlacement({ row, col }) {
    if (selectedTool.value === 'inspect') {
      return
    }

    dragSelection.value = {
      start: { row, col },
      end: { row, col }
    }
    hoveredTile.value = { row, col }
  }

  function updatePlacement({ row, col }) {
    hoveredTile.value = { row, col }

    if (!dragSelection.value) {
      return
    }

    dragSelection.value = {
      ...dragSelection.value,
      end: { row, col }
    }
  }

  function finalizePlacement() {
    if (!dragSelection.value) {
      return
    }

    const tool = selectedTool.value
    const targetedCells = cellsForTool(tool, dragSelection.value.start, dragSelection.value.end)
    const nextGrid = cloneGrid(grid.value)
    let spent = 0
    let applied = 0
    let lastReason = ''

    for (const cellPos of targetedCells) {
      const preview = placementPreviewAt(cellPos.row, cellPos.col, tool)

      if (!preview.valid) {
        lastReason = preview.reason
        continue
      }

      const targetCell = grid.value[cellPos.row][cellPos.col]
      const cost = toolCostAt(tool, targetCell)

      if (!Number.isFinite(cost)) {
        lastReason = 'Uma das estruturas selecionadas ja esta no nivel maximo.'
        continue
      }

      if (money.value - spent < cost) {
        lastReason = 'Dinheiro insuficiente para concluir toda a selecao.'
        break
      }

      const cell = nextGrid[cellPos.row][cellPos.col]
      let changed = false

      if (tool === 'bulldoze') {
        applyBulldoze(nextGrid, cellPos.row, cellPos.col)
        changed = true
      } else if (isZoneTool(tool)) {
        const meta = zoneToolMeta(tool)
        cell.zone = createZone(
          meta.baseType,
          Math.min(cell.zone.development, maxDevelopmentForDensity(meta.densityLevel)),
          meta.densityLevel,
          false,
          false,
          false
        )
        changed = true
      } else if (tool === 'terrain-water' || tool === 'terrain-land') {
        changed = applyTerrain(tool, cell)
      } else if (ROAD_TYPES.has(tool)) {
        cell.road = { type: tool }
        changed = true
      } else if (POWER_TYPES.has(tool)) {
        cell.power = createPower(tool, false)

        if (tool === 'hydro') {
          cell.road = { type: null }
          cell.water = createWater()
        }

        changed = true
      } else if (WATER_TYPES.has(tool)) {
        cell.water.type = tool
        cell.water.supplied = false

        if (tool === 'pump') {
          cell.road = { type: null }
        }

        changed = true
      } else if (isServiceTool(tool)) {
        changed = applyService(nextGrid, cellPos.row, cellPos.col, tool)
      }

      if (changed) {
        spent += cost
        applied += 1
      }
    }

    dragSelection.value = null

    if (applied === 0) {
      if (lastReason) {
        statusMessage.value = lastReason
      }
      return
    }

    money.value -= spent
    playTone(tool === 'bulldoze' ? 'bulldoze' : 'build')
    refreshSimulation(nextGrid)

    if (tool === 'bulldoze') {
      statusMessage.value = `Demolicao aplicada em ${applied} tile(s).`
    } else {
      const label = TOOLS.find((item) => item.id === tool)?.label
      statusMessage.value = `${label} aplicado em ${applied} tile(s).`
    }
  }

  function cancelPlacement() {
    dragSelection.value = null
  }

  function tick() {
    if (!gameStarted.value) {
      return
    }

    const speed = speedById(selectedSpeed.value)

    if (speed.hoursPerTick === 0) {
      return
    }

    const previousHours = clock.value.totalHours
    const nextHours = previousHours + speed.hoursPerTick
    const crossedWeeks = weekNumber(nextHours) - weekNumber(previousHours)

    const nextGrid = cloneGrid(grid.value)
    advanceIncidents(nextGrid, speed.hoursPerTick)
    clock.value = createClock(nextHours)
    refreshSimulation(nextGrid, { hoursElapsed: speed.hoursPerTick, recordHistory: true })

    if (crossedWeeks > 0) {
      const weeklyNet = stats.value.weeklyNet * crossedWeeks
      money.value += weeklyNet
      stats.value = {
        ...stats.value,
        money: money.value
      }
      statusMessage.value = weeklyNet >= 0
        ? `Fechamento semanal: +$${weeklyNet}.`
        : `Fechamento semanal: -$${Math.abs(weeklyNet)}.`
    }
  }

  onMounted(() => {
    refreshSimulation(grid.value, { recordHistory: true })
    updateSaveAvailability()
    timerId = window.setInterval(tick, BASE_TICK_MS)
  })

  onBeforeUnmount(() => {
    if (timerId) {
      window.clearInterval(timerId)
    }
  })

  const hoverDetails = computed(() => {
    const activeTile = inspectedTile.value ?? hoveredTile.value

    if (!activeTile) {
      return null
    }

    const cell = grid.value[activeTile.row]?.[activeTile.col]

    if (!cell) {
      return null
    }

    const preview = placementPreviewAt(activeTile.row, activeTile.col)
    const issues = []

    if (cell.zone.type) {
      if (!cell.zone.roadAccess) issues.push('Sem acesso por rua')
      if (!cell.zone.powered) issues.push('Sem energia')
      if (!cell.zone.watered) issues.push('Sem agua')
      if (!cell.zone.garbageServed) issues.push('Sem coleta de lixo')
      if (['residential', 'commercial'].includes(cell.zone.type) && !cell.zone.educationServed) issues.push('Sem cobertura educacional')
      if (!cell.zone.healthServed) issues.push('Sem cobertura de saude')
      if (!cell.zone.securityServed) issues.push('Sem cobertura policial')
      if (!cell.zone.fireServed) issues.push('Sem cobertura dos bombeiros')
      if (cell.zone.traffic >= 85) issues.push('Transito pesado')
      if (cell.zone.pollution >= 55) issues.push('Poluicao elevada')
      if (cell.zone.landValue <= 25) issues.push('Terreno desvalorizado')
      if (cell.zone.decay >= 35) issues.push('Area em decadencia')
      if (cell.zone.abandoned) issues.push('Lote abandonado')
      if (cell.zone.onFire > 0) issues.push('Incendio ativo')
    }

    return {
      row: activeTile.row,
      col: activeTile.col,
      pinned: Boolean(inspectedTile.value),
      terrain: terrainLabel(cell),
      zone: zoneLabel(cell.zone.type),
      plannedDensity: plannedDensityLabel(cell.zone.plannedDensity),
      density: zoneDensityLabel(cell.zone.development),
      development: cell.zone.development,
      residents: zoneResidentsCount(cell),
      powered: cell.zone.powered,
      watered: cell.zone.watered,
      garbageServed: cell.zone.garbageServed,
      educationServed: cell.zone.educationServed,
      healthServed: cell.zone.healthServed,
      securityServed: cell.zone.securityServed,
      fireServed: cell.zone.fireServed,
      roadAccess: cell.zone.roadAccess,
      road: Boolean(cell.road.type),
      roadType: cell.road.type ? roadLabel(cell.road.type) : 'Nenhuma',
      power: cell.power.type,
      water: cell.water.type,
      service: serviceLevelLabel(cell.service),
      serviceLevel: cell.service.level,
      traffic: cell.zone.traffic,
      pollution: cell.zone.pollution,
      landValue: cell.zone.landValue,
      fireRisk: cell.zone.fireRisk,
      onFire: cell.zone.onFire,
      decay: Math.round(cell.zone.decay),
      abandoned: cell.zone.abandoned,
      areaTier: AREA_TIER_LABELS[cell.zone.areaTier] ?? 'Popular',
      preview,
      issues
    }
  })

  const dragPreview = computed(() => {
    if (!dragSelection.value) {
      return null
    }

    const tool = selectedTool.value
    const cells = cellsForTool(tool, dragSelection.value.start, dragSelection.value.end)
    const cellMap = {}
    let validCount = 0

    for (const cell of cells) {
      const preview = placementPreviewAt(cell.row, cell.col, tool)
      cellMap[`${cell.row}-${cell.col}`] = preview

      if (preview.valid) {
        validCount += 1
      }
    }

    return {
      cells: cellMap,
      count: cells.length,
      validCount
    }
  })

  const alerts = computed(() => {
    if (!gameStarted.value) {
      return []
    }

    const nextAlerts = []

    if (stats.value.money < 5000) {
      nextAlerts.push({ level: 'warning', text: 'Caixa baixo. Considere reduzir expansao ou aumentar areas produtivas.' })
    }

    if (stats.value.powerCapacity > 0 && stats.value.powerUsage >= stats.value.powerCapacity) {
      nextAlerts.push({ level: 'critical', text: 'Capacidade eletrica saturada.' })
    }

    if (stats.value.waterCapacity > 0 && stats.value.waterUsage >= stats.value.waterCapacity) {
      nextAlerts.push({ level: 'critical', text: 'Capacidade de agua saturada.' })
    }

    if (stats.value.roadConnectedBuildings < stats.value.poweredBuildings || stats.value.roadConnectedBuildings < stats.value.wateredBuildings) {
      nextAlerts.push({ level: 'warning', text: 'Ha zonas sem acesso viario suficiente.' })
    }

    if (stats.value.trafficCapacity > 0) {
      const trafficRatio = Math.round((stats.value.trafficLoad / stats.value.trafficCapacity) * 100)

      if (trafficRatio >= 85) {
        nextAlerts.push({ level: 'critical', text: 'Transito saturado. Expanda a malha viaria.' })
      } else if (trafficRatio >= 60) {
        nextAlerts.push({ level: 'warning', text: 'Transito em alta. Algumas areas podem crescer mais devagar.' })
      }
    }

    if (stats.value.garbageCapacity === 0 && stats.value.population > 0) {
      nextAlerts.push({ level: 'warning', text: 'Sua cidade ainda nao tem coleta de lixo.' })
    } else if (stats.value.garbageCapacity > 0 && stats.value.garbageUsage >= stats.value.garbageCapacity) {
      nextAlerts.push({ level: 'critical', text: 'Sistema de lixo saturado. Construa outro aterro.' })
    } else if (stats.value.garbageUnservedBuildings > 0) {
      nextAlerts.push({ level: 'warning', text: 'Ha zonas sem cobertura de lixo pela rede viaria.' })
    }

    if (stats.value.educationCapacity === 0 && stats.value.population > 0) {
      nextAlerts.push({ level: 'info', text: 'Sua cidade ainda nao tem escola.' })
    } else if (stats.value.educationCapacity > 0 && stats.value.educationUsage >= stats.value.educationCapacity) {
      nextAlerts.push({ level: 'warning', text: 'Cobertura educacional no limite. Considere construir outra escola.' })
    }

    if (stats.value.healthCapacity === 0 && stats.value.population > 0) {
      nextAlerts.push({ level: 'info', text: 'Sua cidade ainda nao tem clinica.' })
    } else if (stats.value.healthCapacity > 0 && stats.value.healthUsage >= stats.value.healthCapacity) {
      nextAlerts.push({ level: 'warning', text: 'Cobertura de saude no limite. Considere construir outra clinica.' })
    }

    if (stats.value.securityCapacity === 0 && stats.value.population > 0) {
      nextAlerts.push({ level: 'info', text: 'Sua cidade ainda nao tem delegacia.' })
    } else if (stats.value.securityCapacity > 0 && stats.value.securityUsage >= stats.value.securityCapacity) {
      nextAlerts.push({ level: 'warning', text: 'Cobertura policial no limite. Considere construir outra delegacia.' })
    }

    if (stats.value.fireCapacity === 0 && stats.value.population > 0) {
      nextAlerts.push({ level: 'info', text: 'Sua cidade ainda nao tem bombeiros.' })
    } else if (stats.value.fireCapacity > 0 && stats.value.fireUsage >= stats.value.fireCapacity) {
      nextAlerts.push({ level: 'warning', text: 'Cobertura dos bombeiros no limite. Expanda o atendimento.' })
    }

    if (stats.value.activeFires > 0) {
      nextAlerts.push({ level: 'critical', text: `Incendios ativos: ${stats.value.activeFires}. Priorize cobertura e agua.` })
    }

    if (stats.value.pollutionAverage >= 48) {
      nextAlerts.push({ level: 'critical', text: 'Poluicao urbana alta. Afaste industrias e limpe areas sensiveis.' })
    } else if (stats.value.pollutionAverage >= 32) {
      nextAlerts.push({ level: 'warning', text: 'Poluicao em crescimento. Valor residencial pode cair.' })
    }

    if (stats.value.landValueAverage <= 28) {
      nextAlerts.push({ level: 'warning', text: 'Valor medio do terreno esta baixo. Reforce servicos e reduza impactos urbanos.' })
    }

    if (stats.value.decayingZones > 0) {
      nextAlerts.push({ level: 'warning', text: `Ha ${stats.value.decayingZones} zonas em decadencia urbana.` })
    }

    if (stats.value.abandonedZones > 0) {
      nextAlerts.push({ level: 'critical', text: `Ha ${stats.value.abandonedZones} zonas abandonadas na cidade.` })
    }

    const lowDemand = Object.entries(stats.value.demand).filter(([, value]) => value < 25)

    if (lowDemand.length > 0) {
      nextAlerts.push({ level: 'info', text: `Demanda baixa em: ${lowDemand.map(([key]) => zoneLabel(key)).join(', ')}.` })
    }

    return nextAlerts
  })

  return {
    alerts,
    beginPlacement,
    cityInfo: computed(() => ({
      cityName: cityName.value,
      mayorName: mayorName.value,
      difficulty: difficulty.value,
      difficultyLabel: DIFFICULTY_LEVELS[difficulty.value]?.label ?? DIFFICULTY_LEVELS.normal.label
    })),
    cancelPlacement,
    clock: computed(() => formatClock(clock.value.totalHours)),
    difficulties: Object.values(DIFFICULTY_LEVELS),
    dragPreview,
    endPlacement: finalizePlacement,
    grid: computed(() => grid.value),
    heatmaps: computed(() => heatmaps.value),
    hoveredTile: computed(() => hoveredTile.value),
    hoverDetails,
    inspectTile,
    inspectedTile: computed(() => inspectedTile.value),
    history: computed(() => history.value),
    gameStarted: computed(() => gameStarted.value),
    layerVisibility: computed(() => layerVisibility.value),
    layerModes: LAYERS,
    overlayModes: OVERLAY_MODES,
    placementPreviewAt,
    poweredTiles: computed(() => poweredTiles.value),
    saveGame,
    loadGame,
    hasSave: computed(() => hasSave.value),
    regenerateMap: resetGame,
    roadLoads: computed(() => roadLoads.value),
    selectTool,
    setSelectedOverlay,
    selectedLayer: computed(() => selectedLayer.value),
    selectedOverlay: computed(() => selectedOverlay.value),
    selectedSpeed: computed(() => selectedSpeed.value),
    selectedTool: computed(() => selectedTool.value),
    finance: computed(() => ({
      taxes: taxRates.value,
      week: weeklyClockDetails(clock.value.totalHours).week,
      hoursRemaining: weeklyClockDetails(clock.value.totalHours).hoursRemaining,
      weeklyRevenue: stats.value.weeklyRevenue,
      weeklyExpenses: stats.value.weeklyExpenses,
      weeklyNet: stats.value.weeklyNet,
      revenueBySector: stats.value.projectedRevenueBySector,
      expenseByArea: stats.value.projectedExpenseByArea
    })),
    setTaxRate,
    soundEnabled: computed(() => soundEnabled.value),
    setHoveredTile,
    setSelectedLayer,
    setSpeed,
    speedModes: TIME_SPEEDS,
    stats: computed(() => stats.value),
    startGame,
    statusMessage: computed(() => statusMessage.value),
    taxRates: computed(() => taxRates.value),
    toggleSound,
    toggleLayerVisibility,
    tools: TOOLS,
    updatePlacement,
    wateredTiles: computed(() => wateredTiles.value)
  }
}
