import grassTileSrc from '../assets/tilesets/water/Grass_Tile.png'
import waterFrame1 from '../assets/tilesets/water/32x32/Grass-Water_1.png'
import waterFrame2 from '../assets/tilesets/water/32x32/Grass-Water_2.png'
import waterFrame3 from '../assets/tilesets/water/32x32/Grass-Water_3.png'
import waterFrame4 from '../assets/tilesets/water/32x32/Grass-Water_4.png'
import waterFrame5 from '../assets/tilesets/water/32x32/Grass-Water_5.png'
import waterFrame6 from '../assets/tilesets/water/32x32/Grass-Water_6.png'

const svgCache = new Map()
const WATER_TILESET_FRAMES = [waterFrame1, waterFrame2, waterFrame3, waterFrame4, waterFrame5, waterFrame6]
export const WATER_TERRAIN_FRAME_SRCS = WATER_TILESET_FRAMES
const WATER_TILESET_LAYOUT = { cols: 11, rows: 5 }
const WATER_TILE_VARIANTS = {
  isolated: { col: 3, row: 2 },
  onlyLeft: { col: 2, row: 3 },
  onlyDown: { col: 3, row: 0 },
  onlyRight: { col: 0, row: 3 },
  onlyUp: { col: 3, row: 2 },
  horizontal: { col: 1, row: 3 },
  vertical: { col: 3, row: 1 },
  missingUpLeft: { col: 0, row: 0 },
  missingUp: { col: 1, row: 0 },
  missingUpRight: { col: 2, row: 0 },
  missingLeft: { col: 2, row: 1 },
  missingRight: { col: 0, row: 1 },
  missingDownLeft: { col: 0, row: 2 },
  missingDown: { col: 1, row: 2 },
  missingDownRight: { col: 2, row: 2 },
  innerAll: { col: 8, row: 4 },
  innerMissingUpLeft: { col: 1, row: 1 },
  innerMissingUpRight: { col: 1, row: 1 },
  innerMissingDownLeft: { col: 1, row: 1 },
  innerMissingDownRight: { col: 1, row: 1 },
  full: { col: 10, row: 4 }
}

const SERVICE_LAYOUTS = {
  landfill: {
    1: { cols: 1, rows: 1 },
    2: { cols: 2, rows: 2 },
    3: { cols: 3, rows: 2 },
    4: { cols: 3, rows: 3 }
  },
  school: {
    1: { cols: 1, rows: 1 },
    2: { cols: 2, rows: 2 },
    3: { cols: 3, rows: 2 },
    4: { cols: 3, rows: 3 }
  },
  clinic: {
    1: { cols: 1, rows: 1 },
    2: { cols: 2, rows: 2 },
    3: { cols: 3, rows: 2 },
    4: { cols: 3, rows: 3 }
  },
  police: {
    1: { cols: 1, rows: 1 },
    2: { cols: 2, rows: 2 },
    3: { cols: 3, rows: 2 },
    4: { cols: 3, rows: 3 }
  },
  fire: {
    1: { cols: 1, rows: 1 },
    2: { cols: 2, rows: 2 },
    3: { cols: 3, rows: 2 },
    4: { cols: 3, rows: 3 }
  }
}

function spriteSpec(src, rotation = 0, options = {}) {
  return { src, rotation, ...options }
}

function sheetSpriteSpec(src, tileCol, tileRow, options = {}) {
  return spriteSpec(src, 0, {
    sheetCols: options.sheetCols ?? 1,
    sheetRows: options.sheetRows ?? 1,
    tileCol,
    tileRow,
    ...options
  })
}

function animatedSheetSpriteSpec(frameSources, tileCol, tileRow, options = {}) {
  return spriteSpec(frameSources[0], 0, {
    animationFrames: frameSources,
    sheetCols: options.sheetCols ?? 1,
    sheetRows: options.sheetRows ?? 1,
    tileCol,
    tileRow,
    ...options
  })
}

function normalizedLevel(development) {
  if (development <= 1) {
    return 1
  }

  if (development <= 3) {
    return 2
  }

  if (development <= 5) {
    return 3
  }

  return 4
}

function hasZone(cell) {
  return Boolean(cell.zone.type)
}

function hasRoad(cell) {
  return Boolean(cell.road.type)
}

function hasPower(cell) {
  return Boolean(cell.power.type)
}

function hasWater(cell) {
  return Boolean(cell.water.type)
}

function hasService(cell) {
  return Boolean(cell.service?.type)
}

function connectionMask(grid, row, col, matcher) {
  return {
    up: row > 0 && matcher(grid[row - 1][col], 'up'),
    right: col < grid[row].length - 1 && matcher(grid[row][col + 1], 'right'),
    down: row < grid.length - 1 && matcher(grid[row + 1][col], 'down'),
    left: col > 0 && matcher(grid[row][col - 1], 'left')
  }
}

function diagonalMask(grid, row, col, matcher) {
  return {
    upRight: row > 0 && col < grid[row].length - 1 && matcher(grid[row - 1][col + 1], 'upRight'),
    downRight: row < grid.length - 1 && col < grid[row].length - 1 && matcher(grid[row + 1][col + 1], 'downRight'),
    downLeft: row < grid.length - 1 && col > 0 && matcher(grid[row + 1][col - 1], 'downLeft'),
    upLeft: row > 0 && col > 0 && matcher(grid[row - 1][col - 1], 'upLeft')
  }
}

function maskKey(mask) {
  return `${Number(mask.up)}${Number(mask.right)}${Number(mask.down)}${Number(mask.left)}`
}

function waterTileVariant(mask, diagonals) {
  const key = maskKey(mask)

  const variantMap = {
    '0000': WATER_TILE_VARIANTS.isolated,
    '0001': WATER_TILE_VARIANTS.onlyLeft,
    '0010': WATER_TILE_VARIANTS.onlyDown,
    '0011': WATER_TILE_VARIANTS.missingUpRight,
    '0100': WATER_TILE_VARIANTS.onlyRight,
    '0101': WATER_TILE_VARIANTS.horizontal,
    '0110': WATER_TILE_VARIANTS.missingUpLeft,
    '0111': WATER_TILE_VARIANTS.missingUp,
    '1000': WATER_TILE_VARIANTS.onlyUp,
    '1001': WATER_TILE_VARIANTS.missingDownRight,
    '1010': WATER_TILE_VARIANTS.vertical,
    '1011': WATER_TILE_VARIANTS.missingLeft,
    '1100': WATER_TILE_VARIANTS.missingDownLeft,
    '1101': WATER_TILE_VARIANTS.missingDown,
    '1110': WATER_TILE_VARIANTS.missingRight,
    '1111': WATER_TILE_VARIANTS.full
  }

  if (key === '1111') {
    const presentDiagonalCount = [
      diagonals.upLeft,
      diagonals.upRight,
      diagonals.downRight,
      diagonals.downLeft
    ].filter(Boolean).length

    if (presentDiagonalCount === 0) {
      return WATER_TILE_VARIANTS.innerAll
    }

    if (presentDiagonalCount === 4) {
      return WATER_TILE_VARIANTS.full
    }

    if (!diagonals.upLeft && diagonals.upRight && diagonals.downRight && diagonals.downLeft) {
      return WATER_TILE_VARIANTS.innerMissingUpLeft
    }

    if (!diagonals.upRight && diagonals.upLeft && diagonals.downRight && diagonals.downLeft) {
      return WATER_TILE_VARIANTS.innerMissingUpRight
    }

    if (!diagonals.downRight && diagonals.upLeft && diagonals.upRight && diagonals.downLeft) {
      return WATER_TILE_VARIANTS.innerMissingDownRight
    }

    if (!diagonals.downLeft && diagonals.upLeft && diagonals.upRight && diagonals.downRight) {
      return WATER_TILE_VARIANTS.innerMissingDownLeft
    }
  }

  return variantMap[key] ?? WATER_TILE_VARIANTS.full
}

function svgDataUrl(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function edgePoint(direction) {
  return {
    up: [16, 0],
    right: [32, 16],
    down: [16, 32],
    left: [0, 16]
  }[direction]
}

function pathFromMask(mask, allowStub = true) {
  const active = ['up', 'right', 'down', 'left'].filter((direction) => mask[direction])

  if (active.length === 0) {
    return allowStub ? 'M 8 16 L 24 16' : ''
  }

  return active
    .map((direction) => {
      const [x, y] = edgePoint(direction)
      return `M 16 16 L ${x} ${y}`
    })
    .join(' ')
}

function roadSvg(mask, type = 'road') {
  const path = pathFromMask(mask)
  const isAvenue = type === 'avenue'
  const outerWidth = isAvenue ? 20 : 16
  const innerWidth = isAvenue ? 14 : 10
  const median = isAvenue
    ? `<path d="${path}" stroke="#83a84c" stroke-width="4" stroke-linecap="square" stroke-linejoin="round" fill="none" />`
    : ''
  const center = isAvenue
    ? '<rect x="12" y="12" width="8" height="8" rx="1.5" fill="#83a84c" />'
    : '<rect x="11" y="11" width="10" height="10" rx="2" fill="#696c70" stroke="#b7b3ab" stroke-width="2" />'
  const laneMark = isAvenue
    ? `
      <path d="${path}" stroke="#f4f0da" stroke-width="1.05" stroke-dasharray="3 4" stroke-linecap="round" fill="none" opacity="0.72" transform="translate(-3 0)" />
      <path d="${path}" stroke="#f4f0da" stroke-width="1.05" stroke-dasharray="3 4" stroke-linecap="round" fill="none" opacity="0.72" transform="translate(3 0)" />
    `
    : `<path d="${path}" stroke="#f4f0da" stroke-width="1.6" stroke-dasharray="4 4" stroke-linecap="round" fill="none" opacity="0.85" />`

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      <path d="${path}" stroke="#b7b3ab" stroke-width="${outerWidth}" stroke-linecap="square" stroke-linejoin="round" fill="none" />
      <path d="${path}" stroke="#696c70" stroke-width="${innerWidth}" stroke-linecap="square" stroke-linejoin="round" fill="none" />
      ${median}
      ${center}
      ${laneMark}
    </svg>
  `
}

function powerSvg(mask, isPole) {
  const path = pathFromMask(mask)
  const pole = isPole
    ? `
      <rect x="14" y="7" width="4" height="18" rx="1" fill="#7b5537" />
      <rect x="10" y="9" width="12" height="2.4" rx="1" fill="#b9916f" />
    `
    : '<circle cx="16" cy="16" r="2.2" fill="#795548" />'

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      <path d="${path}" stroke="#4b2518" stroke-width="4.2" stroke-linecap="round" fill="none" opacity="0.35" />
      <path d="${path}" stroke="#e53935" stroke-width="2" stroke-linecap="round" fill="none" />
      ${pole}
    </svg>
  `
}

function pipeSvg(mask) {
  const path = pathFromMask(mask)

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      <path d="${path}" stroke="#6ea3af" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      <path d="${path}" stroke="#d6f5ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      <circle cx="16" cy="16" r="4" fill="#d6f5ff" opacity="0.95" />
      <circle cx="16" cy="16" r="2.2" fill="#9fd9eb" opacity="0.95" />
    </svg>
  `
}

function hydroSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      <rect x="4" y="4" width="24" height="9" rx="2" fill="#1b6d8d" />
      <rect x="5" y="13" width="22" height="7" rx="1.5" fill="#9fa4ab" />
      <rect x="7" y="14" width="3" height="10" rx="1" fill="#d8dde2" />
      <rect x="14.5" y="14" width="3" height="10" rx="1" fill="#d8dde2" />
      <rect x="22" y="14" width="3" height="10" rx="1" fill="#d8dde2" />
      <path d="M8.5 24 C8 27, 9 28, 8.5 31" stroke="#7fe7ff" stroke-width="2" fill="none" />
      <path d="M16 24 C15.5 27, 16.5 28, 16 31" stroke="#7fe7ff" stroke-width="2" fill="none" />
      <path d="M23.5 24 C23 27, 24 28, 23.5 31" stroke="#7fe7ff" stroke-width="2" fill="none" />
    </svg>
  `
}

function pumpSvg(mask) {
  const path = pathFromMask(mask, false)
  const downStub = mask.down ? '' : 'M 16 22 L 16 32'

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      <rect x="5" y="6" width="13" height="15" rx="2" fill="#96dff2" stroke="#3c7180" stroke-width="1.4" />
      <rect x="18" y="8" width="9" height="13" rx="2" fill="#8a969c" stroke="#4a5358" stroke-width="1.2" />
      <rect x="8" y="9" width="7" height="4" rx="1" fill="#dffcff" />
      <path d="${path} ${downStub}" stroke="#6ea3af" stroke-width="8" stroke-linecap="round" fill="none" />
      <path d="${path} ${downStub}" stroke="#d6f5ff" stroke-width="4.5" stroke-linecap="round" fill="none" />
    </svg>
  `
}

function landfillSvg(level = 1) {
  const overlays = {
    1: '<rect x="20" y="21" width="6" height="3" rx="1" fill="#95a56c" />',
    2: '<rect x="18" y="20" width="8" height="4" rx="1" fill="#95a56c" /><rect x="8" y="11" width="7" height="4" rx="1" fill="#b9c985" />',
    3: '<rect x="17" y="20" width="10" height="4" rx="1" fill="#95a56c" /><rect x="7" y="10" width="9" height="5" rx="1" fill="#b9c985" /><rect x="22" y="8" width="4" height="8" rx="1" fill="#6d7c3e" />',
    4: '<rect x="16" y="20" width="11" height="4" rx="1" fill="#95a56c" /><rect x="7" y="10" width="10" height="5" rx="1" fill="#b9c985" /><rect x="21" y="7" width="5" height="10" rx="1" fill="#6d7c3e" /><rect x="10" y="6" width="5" height="3" rx="1" fill="#ccd89c" />'
  }

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      <path d="M3 23 L10 15 L18 19 L29 11 V28 H3 Z" fill="#7f5f3f" />
      <path d="M3 23 L10 15 L18 19 L29 11" fill="none" stroke="#b28a61" stroke-width="2" />
      <rect x="6" y="9" width="8" height="5" rx="1" fill="#6d7c3e" />
      ${overlays[level] || overlays[1]}
      <circle cx="11" cy="7" r="2" fill="#9fb46f" />
    </svg>
  `
}

function landfillComplexSvg(level, cols, rows) {
  const width = cols * 32
  const height = rows * 32

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="geometricPrecision">
      <rect width="${width}" height="${height}" fill="transparent" />
      <path d="M8 ${height - 14} L${width * 0.28} ${height * 0.36} L${width * 0.48} ${height * 0.58} L${width - 10} ${height * 0.22} V${height - 4} H8 Z" fill="#7f5f3f" />
      <path d="M8 ${height - 14} L${width * 0.28} ${height * 0.36} L${width * 0.48} ${height * 0.58} L${width - 10} ${height * 0.22}" fill="none" stroke="#b28a61" stroke-width="4" />
      <rect x="${width * 0.08}" y="${height * 0.18}" width="${width * 0.2}" height="${height * 0.16}" rx="3" fill="#6d7c3e" />
      <rect x="${width * 0.58}" y="${height * 0.66}" width="${width * 0.18}" height="${height * 0.1}" rx="2" fill="#95a56c" />
      <rect x="${width * 0.72}" y="${height * 0.12}" width="${width * 0.12}" height="${height * 0.24}" rx="2" fill="#6d7c3e" />
      <circle cx="${width * 0.24}" cy="${height * 0.12}" r="${Math.max(4, width * 0.04)}" fill="#9fb46f" />
      ${level >= 3 ? `<rect x="${width * 0.38}" y="${height * 0.16}" width="${width * 0.16}" height="${height * 0.12}" rx="2" fill="#ccd89c" />` : ''}
      ${level >= 4 ? `<rect x="${width * 0.08}" y="${height * 0.72}" width="${width * 0.28}" height="${height * 0.12}" rx="2" fill="#59633d" opacity="0.9" />` : ''}
    </svg>
  `
}

function schoolSvg(level = 1) {
  const wing = level >= 2 ? '<rect x="3" y="15" width="6" height="11" rx="1.2" fill="#c89ae3" />' : ''
  const tower = level >= 3
    ? '<rect x="22" y="8" width="5" height="18" rx="1.2" fill="#8e62b1" /><rect x="23.5" y="11" width="2" height="2" fill="#f4e8ff" />'
    : ''

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      ${wing}
      <rect x="6" y="12" width="20" height="14" rx="1.5" fill="#b784d6" />
      <path d="M4 13 L16 6 L28 13" fill="none" stroke="#69428a" stroke-width="2" stroke-linejoin="round" />
      <rect x="14" y="18" width="4" height="8" fill="#f4e8ff" />
      <rect x="9" y="16" width="3" height="3" fill="#f4e8ff" />
      <rect x="20" y="16" width="3" height="3" fill="#f4e8ff" />
      <path d="M24 8 V4" stroke="#69428a" stroke-width="2" />
      <path d="M24 4 L28 6 L24 8 Z" fill="#f2d26a" />
      ${tower}
    </svg>
  `
}

function schoolComplexSvg(level, cols, rows) {
  const width = cols * 32
  const height = rows * 32

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="geometricPrecision">
      <rect width="${width}" height="${height}" fill="transparent" />
      <rect x="8" y="${height * 0.34}" width="${width - 16}" height="${height * 0.42}" rx="4" fill="#b784d6" />
      <path d="M6 ${height * 0.4} L${width / 2} ${height * 0.16} L${width - 6} ${height * 0.4}" fill="none" stroke="#69428a" stroke-width="4" stroke-linejoin="round" />
      <rect x="${width * 0.42}" y="${height * 0.5}" width="${width * 0.12}" height="${height * 0.26}" fill="#f4e8ff" />
      <rect x="${width * 0.18}" y="${height * 0.46}" width="${width * 0.08}" height="${height * 0.09}" fill="#f4e8ff" />
      <rect x="${width * 0.74}" y="${height * 0.46}" width="${width * 0.08}" height="${height * 0.09}" fill="#f4e8ff" />
      <rect x="${width * 0.1}" y="${height * 0.78}" width="${width * 0.8}" height="${height * 0.1}" rx="3" fill="#81a253" opacity="0.95" />
      ${level >= 3 ? `<rect x="${width * 0.78}" y="${height * 0.18}" width="${width * 0.1}" height="${height * 0.48}" rx="3" fill="#8e62b1" />` : ''}
      ${level >= 4 ? `<rect x="${width * 0.12}" y="${height * 0.12}" width="${width * 0.16}" height="${height * 0.16}" rx="3" fill="#c89ae3" />` : ''}
    </svg>
  `
}

function clinicSvg(level = 1) {
  const annex = level >= 2 ? '<rect x="3" y="12" width="7" height="14" rx="1.8" fill="#ea8f89" />' : ''
  const tower = level >= 3
    ? '<rect x="20" y="6" width="8" height="20" rx="1.5" fill="#c95a56" /><rect x="22" y="10" width="4" height="4" fill="#fff3f3" />'
    : ''

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      ${annex}
      <rect x="6" y="9" width="20" height="17" rx="2" fill="#d86b67" />
      <rect x="11" y="5" width="10" height="5" rx="1.5" fill="#f2dede" />
      <rect x="14" y="12" width="4" height="9" fill="#fff3f3" />
      <rect x="11.5" y="14.5" width="9" height="4" fill="#fff3f3" />
      <rect x="9" y="21" width="4" height="5" fill="#f9d7d7" />
      <rect x="19" y="21" width="4" height="5" fill="#f9d7d7" />
      ${tower}
    </svg>
  `
}

function clinicComplexSvg(level, cols, rows) {
  const width = cols * 32
  const height = rows * 32

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="geometricPrecision">
      <rect width="${width}" height="${height}" fill="transparent" />
      <rect x="8" y="${height * 0.26}" width="${width - 16}" height="${height * 0.52}" rx="5" fill="#d86b67" />
      <rect x="${width * 0.36}" y="${height * 0.14}" width="${width * 0.28}" height="${height * 0.14}" rx="3" fill="#f2dede" />
      <rect x="${width * 0.46}" y="${height * 0.4}" width="${width * 0.08}" height="${height * 0.22}" fill="#fff3f3" />
      <rect x="${width * 0.4}" y="${height * 0.47}" width="${width * 0.2}" height="${height * 0.08}" fill="#fff3f3" />
      <rect x="${width * 0.12}" y="${height * 0.74}" width="${width * 0.16}" height="${height * 0.12}" fill="#f9d7d7" />
      <rect x="${width * 0.72}" y="${height * 0.74}" width="${width * 0.16}" height="${height * 0.12}" fill="#f9d7d7" />
      ${level >= 3 ? `<rect x="${width * 0.74}" y="${height * 0.16}" width="${width * 0.12}" height="${height * 0.44}" rx="3" fill="#c95a56" />` : ''}
      ${level >= 4 ? `<rect x="${width * 0.08}" y="${height * 0.18}" width="${width * 0.16}" height="${height * 0.42}" rx="3" fill="#ea8f89" />` : ''}
    </svg>
  `
}

function policeSvg(level = 1) {
  const base = level >= 2 ? '<rect x="7" y="23" width="18" height="3" rx="1" fill="#aeb7f0" />' : '<rect x="10" y="23" width="12" height="3" rx="1" fill="#aeb7f0" />'
  const tower = level >= 3
    ? '<rect x="21" y="9" width="5" height="14" rx="1.2" fill="#4f61bc" /><rect x="22.2" y="12" width="2.4" height="2.4" fill="#eef1ff" />'
    : ''

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      <path d="M16 4 L8 7 V14 C8 20 11.5 24 16 27 C20.5 24 24 20 24 14 V7 Z" fill="#6c7bd6" />
      <path d="M16 9 V20" stroke="#eef1ff" stroke-width="2.2" />
      <path d="M11 14.5 H21" stroke="#eef1ff" stroke-width="2.2" />
      ${base}
      ${tower}
    </svg>
  `
}

function policeComplexSvg(level, cols, rows) {
  const width = cols * 32
  const height = rows * 32

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="geometricPrecision">
      <rect width="${width}" height="${height}" fill="transparent" />
      <rect x="10" y="${height * 0.32}" width="${width - 20}" height="${height * 0.42}" rx="4" fill="#6c7bd6" />
      <path d="M${width / 2} ${height * 0.16} L${width * 0.24} ${height * 0.28} V${height * 0.46} C${width * 0.24} ${height * 0.64}, ${width * 0.36} ${height * 0.78}, ${width / 2} ${height * 0.88} C${width * 0.64} ${height * 0.78}, ${width * 0.76} ${height * 0.64}, ${width * 0.76} ${height * 0.46} V${height * 0.28} Z" fill="#5364c2" />
      <path d="M${width / 2} ${height * 0.28} V${height * 0.62}" stroke="#eef1ff" stroke-width="4" />
      <path d="M${width * 0.38} ${height * 0.44} H${width * 0.62}" stroke="#eef1ff" stroke-width="4" />
      <rect x="${width * 0.18}" y="${height * 0.78}" width="${width * 0.64}" height="${height * 0.08}" rx="3" fill="#aeb7f0" />
      ${level >= 3 ? `<rect x="${width * 0.74}" y="${height * 0.18}" width="${width * 0.1}" height="${height * 0.34}" rx="3" fill="#4f61bc" />` : ''}
      ${level >= 4 ? `<rect x="${width * 0.08}" y="${height * 0.2}" width="${width * 0.14}" height="${height * 0.2}" rx="3" fill="#8190e6" />` : ''}
    </svg>
  `
}

function fireSvg(level = 1) {
  const tower = level >= 3
    ? '<rect x="20" y="8" width="6" height="16" rx="1.4" fill="#d96a2f" /><rect x="21.5" y="11" width="3" height="3" fill="#fff2e2" />'
    : ''
  const annex = level >= 2 ? '<rect x="4" y="14" width="6" height="12" rx="1.2" fill="#f0a15f" />' : ''

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      ${annex}
      <rect x="7" y="11" width="19" height="15" rx="2" fill="#ef7f37" />
      <rect x="11" y="8" width="11" height="4" rx="1.2" fill="#952b1d" />
      <rect x="14" y="18" width="5" height="8" fill="#fff2e2" />
      <rect x="10" y="15" width="3" height="3" fill="#fff2e2" />
      <rect x="20" y="15" width="3" height="3" fill="#fff2e2" />
      <path d="M16 5c.9 1.7 2.6 2.8 2.6 4.5 0 1.5-.9 2.6-2.1 3.4.3-1.5-.4-2.4-1.3-3.3-.8.9-1.9 2.1-1.9 4 0 1.7 1.2 3 2.7 3" fill="none" stroke="#ffd091" stroke-width="1.6" stroke-linecap="round" />
      ${tower}
    </svg>
  `
}

function fireComplexSvg(level, cols, rows) {
  const width = cols * 32
  const height = rows * 32

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="geometricPrecision">
      <rect width="${width}" height="${height}" fill="transparent" />
      <rect x="8" y="${height * 0.28}" width="${width - 16}" height="${height * 0.5}" rx="5" fill="#ef7f37" />
      <rect x="${width * 0.34}" y="${height * 0.16}" width="${width * 0.3}" height="${height * 0.12}" rx="3" fill="#952b1d" />
      <rect x="${width * 0.44}" y="${height * 0.48}" width="${width * 0.12}" height="${height * 0.3}" fill="#fff2e2" />
      <rect x="${width * 0.2}" y="${height * 0.4}" width="${width * 0.08}" height="${height * 0.1}" fill="#fff2e2" />
      <rect x="${width * 0.72}" y="${height * 0.4}" width="${width * 0.08}" height="${height * 0.1}" fill="#fff2e2" />
      <path d="M${width * 0.52} ${height * 0.1}c${width * 0.03} ${-height * 0.04}, ${width * 0.08} ${height * 0.02}, ${width * 0.08} ${height * 0.08} 0 ${height * 0.06}, ${-width * 0.04} ${height * 0.1}, ${-width * 0.08} ${height * 0.12}" fill="none" stroke="#ffd091" stroke-width="4" stroke-linecap="round" />
      ${level >= 3 ? `<rect x="${width * 0.76}" y="${height * 0.14}" width="${width * 0.1}" height="${height * 0.46}" rx="3" fill="#d96a2f" />` : ''}
      ${level >= 4 ? `<rect x="${width * 0.1}" y="${height * 0.18}" width="${width * 0.16}" height="${height * 0.2}" rx="3" fill="#f0a15f" />` : ''}
    </svg>
  `
}

function transparentSpec(key, builder) {
  if (!svgCache.has(key)) {
    svgCache.set(key, spriteSpec(svgDataUrl(builder())))
  }

  return svgCache.get(key)
}

function layoutForService(type, level) {
  return SERVICE_LAYOUTS[type]?.[level] ?? { cols: 1, rows: 1 }
}

function serviceSheetSpec(type, level, offsetCol, offsetRow) {
  const layout = layoutForService(type, level)
  const key = `service-sheet-${type}-${level}`
  let baseSpec = svgCache.get(key)

  if (!baseSpec) {
    const builder = {
      landfill: layout.cols === 1 && layout.rows === 1
        ? () => landfillSvg(level)
        : () => landfillComplexSvg(level, layout.cols, layout.rows),
      school: layout.cols === 1 && layout.rows === 1
        ? () => schoolSvg(level)
        : () => schoolComplexSvg(level, layout.cols, layout.rows),
      clinic: layout.cols === 1 && layout.rows === 1
        ? () => clinicSvg(level)
        : () => clinicComplexSvg(level, layout.cols, layout.rows),
      police: layout.cols === 1 && layout.rows === 1
        ? () => policeSvg(level)
        : () => policeComplexSvg(level, layout.cols, layout.rows),
      fire: layout.cols === 1 && layout.rows === 1
        ? () => fireSvg(level)
        : () => fireComplexSvg(level, layout.cols, layout.rows)
    }[type]

    baseSpec = spriteSpec(svgDataUrl(builder()))
    svgCache.set(key, baseSpec)
  }

  return spriteSpec(baseSpec.src, 0, {
    spanCols: layout.cols,
    spanRows: layout.rows,
    offsetCol,
    offsetRow
  })
}

function zoneSvg(type, level) {
  const palettes = {
    residential: {
      body: '#a9d36c',
      roof: '#3f6c2f',
      accent: '#f4e9bf'
    },
    commercial: {
      body: '#5ea8e8',
      roof: '#315f92',
      accent: '#dcefff'
    },
    industrial: {
      body: '#d8b33e',
      roof: '#7d641e',
      accent: '#f6ebc0'
    }
  }

  const palette = palettes[type]

  if (type === 'residential') {
    const houses = {
      1: `
        <path d="M7 19 L12 14 L17 19 V26 H7 Z" fill="${palette.body}" />
        <path d="M6 19 L12 13 L18 19" fill="none" stroke="${palette.roof}" stroke-width="2" stroke-linejoin="round" />
        <rect x="9" y="21" width="3" height="5" fill="${palette.accent}" />
        <rect x="13" y="21" width="2" height="2" fill="${palette.accent}" />
      `,
      2: `
        <path d="M4 20 L8.5 15 L13 20 V26 H4 Z" fill="${palette.body}" />
        <path d="M3 20 L8.5 14 L14 20" fill="none" stroke="${palette.roof}" stroke-width="2" stroke-linejoin="round" />
        <path d="M15 17 L20 12 L26 17 V26 H15 Z" fill="${palette.body}" />
        <path d="M14 17 L20 11 L27 17" fill="none" stroke="${palette.roof}" stroke-width="2" stroke-linejoin="round" />
        <rect x="6" y="21" width="3" height="5" fill="${palette.accent}" />
        <rect x="18" y="20" width="4" height="6" fill="${palette.accent}" />
      `,
      3: `
        <path d="M3 21 L7 17 L11 21 V27 H3 Z" fill="${palette.body}" />
        <path d="M2 21 L7 16 L12 21" fill="none" stroke="${palette.roof}" stroke-width="2" stroke-linejoin="round" />
        <path d="M11 18 L16 13 L22 18 V27 H11 Z" fill="${palette.body}" />
        <path d="M10 18 L16 12 L23 18" fill="none" stroke="${palette.roof}" stroke-width="2" stroke-linejoin="round" />
        <path d="M21 21 L25 17 L29 21 V27 H21 Z" fill="${palette.body}" />
        <path d="M20 21 L25 16 L30 21" fill="none" stroke="${palette.roof}" stroke-width="2" stroke-linejoin="round" />
        <circle cx="27" cy="10" r="3" fill="#4f8d38" />
      `,
      4: `
        <rect x="4" y="15" width="6" height="12" rx="1.5" fill="${palette.body}" />
        <rect x="11" y="12" width="8" height="15" rx="1.5" fill="${palette.body}" />
        <rect x="20" y="9" width="8" height="18" rx="1.5" fill="${palette.body}" />
        <path d="M4 15 L7 12 L10 15" fill="none" stroke="${palette.roof}" stroke-width="2" />
        <path d="M11 12 L15 8 L19 12" fill="none" stroke="${palette.roof}" stroke-width="2" />
        <path d="M20 9 L24 5 L28 9" fill="none" stroke="${palette.roof}" stroke-width="2" />
        <rect x="6" y="18" width="2" height="3" fill="${palette.accent}" />
        <rect x="13" y="16" width="2" height="3" fill="${palette.accent}" />
        <rect x="22" y="13" width="2.5" height="4" fill="${palette.accent}" />
      `
    }

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
        ${houses[level]}
      </svg>
    `
  }

  if (type === 'commercial') {
    const buildings = {
      1: `
        <rect x="6" y="11" width="18" height="15" rx="1.5" fill="${palette.body}" />
        <rect x="9" y="7" width="12" height="5" rx="1" fill="${palette.roof}" />
        <g fill="${palette.accent}">
          <rect x="8" y="14" width="3" height="3" />
          <rect x="13" y="14" width="3" height="3" />
          <rect x="18" y="14" width="3" height="3" />
          <rect x="13" y="20" width="4" height="6" />
        </g>
      `,
      2: `
        <rect x="4" y="12" width="10" height="14" rx="1.5" fill="${palette.body}" />
        <rect x="16" y="8" width="12" height="18" rx="1.5" fill="${palette.body}" />
        <rect x="17" y="5" width="10" height="4" rx="1" fill="${palette.roof}" />
        <g fill="${palette.accent}">
          <rect x="6" y="15" width="2" height="2" />
          <rect x="10" y="15" width="2" height="2" />
          <rect x="18" y="11" width="2.5" height="2.5" />
          <rect x="22" y="11" width="2.5" height="2.5" />
          <rect x="18" y="16" width="2.5" height="2.5" />
          <rect x="22" y="16" width="2.5" height="2.5" />
          <rect x="20" y="21" width="4" height="5" />
        </g>
      `,
      3: `
        <rect x="3" y="12" width="8" height="14" rx="1.5" fill="${palette.body}" />
        <rect x="12" y="8" width="9" height="18" rx="1.5" fill="${palette.body}" />
        <rect x="22" y="10" width="7" height="16" rx="1.5" fill="${palette.body}" />
        <rect x="12" y="5" width="9" height="4" rx="1" fill="${palette.roof}" />
        <g fill="${palette.accent}">
          <rect x="5" y="15" width="2" height="2" />
          <rect x="7.5" y="19" width="2" height="2" />
          <rect x="14" y="11" width="2" height="2" />
          <rect x="17" y="11" width="2" height="2" />
          <rect x="14" y="16" width="2" height="2" />
          <rect x="17" y="16" width="2" height="2" />
          <rect x="24" y="13" width="2" height="2" />
          <rect x="24" y="17" width="2" height="2" />
          <rect x="15" y="21" width="3.5" height="5" />
        </g>
      `,
      4: `
        <rect x="3" y="13" width="7" height="13" rx="1.5" fill="${palette.body}" />
        <rect x="11" y="8" width="8" height="18" rx="1.5" fill="${palette.body}" />
        <rect x="20" y="5" width="9" height="21" rx="1.5" fill="${palette.body}" />
        <rect x="20" y="3" width="9" height="3" rx="1" fill="${palette.roof}" />
        <g fill="${palette.accent}">
          <rect x="5" y="16" width="2" height="2" />
          <rect x="13" y="11" width="2" height="2" />
          <rect x="16" y="11" width="2" height="2" />
          <rect x="22" y="8" width="2.5" height="2.5" />
          <rect x="25" y="8" width="2.5" height="2.5" />
          <rect x="22" y="13" width="2.5" height="2.5" />
          <rect x="25" y="13" width="2.5" height="2.5" />
          <rect x="23" y="19" width="3.5" height="6" />
        </g>
      `
    }

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
        ${buildings[level]}
      </svg>
    `
  }

  const factories = {
    1: `
      <rect x="5" y="16" width="20" height="10" rx="1" fill="${palette.body}" />
      <path d="M5 18 L10 14 L14 18 L18 15 L22 18 V26 H5 Z" fill="${palette.body}" />
      <rect x="21" y="8" width="4" height="10" fill="${palette.roof}" />
      <rect x="8" y="20" width="4" height="3" fill="${palette.accent}" />
      <rect x="15" y="20" width="4" height="3" fill="${palette.accent}" />
    `,
    2: `
      <rect x="3" y="17" width="17" height="9" rx="1" fill="${palette.body}" />
      <path d="M3 19 L7 14 L11 18 L15 14 L20 19 V26 H3 Z" fill="${palette.body}" />
      <rect x="22" y="9" width="3" height="17" fill="${palette.roof}" />
      <rect x="26" y="12" width="3" height="14" fill="${palette.roof}" />
      <rect x="7" y="20" width="3" height="3" fill="${palette.accent}" />
      <rect x="13" y="20" width="3" height="3" fill="${palette.accent}" />
    `,
    3: `
      <rect x="2" y="18" width="15" height="8" rx="1" fill="${palette.body}" />
      <path d="M2 19 L6 14 L10 18 L13 13 L17 18 V26 H2 Z" fill="${palette.body}" />
      <rect x="18" y="15" width="12" height="11" rx="1" fill="${palette.body}" />
      <rect x="20" y="7" width="3" height="19" fill="${palette.roof}" />
      <rect x="25" y="10" width="3" height="16" fill="${palette.roof}" />
      <rect x="6" y="21" width="3" height="2.5" fill="${palette.accent}" />
      <rect x="11" y="21" width="3" height="2.5" fill="${palette.accent}" />
      <rect x="21" y="19" width="6" height="3" fill="${palette.accent}" />
    `,
    4: `
      <rect x="2" y="18" width="12" height="8" rx="1" fill="${palette.body}" />
      <path d="M2 19 L5 15 L8 18 L11 14 L14 18 V26 H2 Z" fill="${palette.body}" />
      <rect x="15" y="16" width="15" height="10" rx="1" fill="${palette.body}" />
      <rect x="18" y="6" width="3" height="20" fill="${palette.roof}" />
      <rect x="24" y="9" width="3" height="17" fill="${palette.roof}" />
      <rect x="6" y="21" width="2.5" height="2.5" fill="${palette.accent}" />
      <rect x="10" y="21" width="2.5" height="2.5" fill="${palette.accent}" />
      <rect x="18" y="19" width="8" height="3.5" fill="${palette.accent}" />
      <circle cx="19.5" cy="4.5" r="1.8" fill="#dfd6b5" opacity="0.7" />
    `
  }

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      ${factories[level]}
    </svg>
  `
}

function zoneSeedSvg(type) {
  const palettes = {
    residential: {
      fill: '#a9d36c',
      border: '#6f963f'
    },
    commercial: {
      fill: '#5ea8e8',
      border: '#346d9f'
    },
    industrial: {
      fill: '#d8b33e',
      border: '#8d6f1f'
    }
  }

  const palette = palettes[type]

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="geometricPrecision">
      <rect x="4" y="4" width="24" height="24" rx="3" fill="${palette.fill}" opacity="0.9" />
      <rect x="4" y="4" width="24" height="24" rx="3" fill="none" stroke="${palette.border}" stroke-width="2" opacity="0.9" />
      <path d="M8 12 H24 M8 18 H24 M12 8 V24 M20 8 V24" stroke="${palette.border}" stroke-width="1" opacity="0.35" />
    </svg>
  `
}

function groundSprite(grid, row, col, animationFrame = 0) {
  const cell = grid[row][col]

  if (cell.terrain.type === 'water') {
    const mask = connectionMask(
      grid,
      row,
      col,
      (neighbor) => neighbor.terrain.type === 'water'
    )
    const diagonals = diagonalMask(
      grid,
      row,
      col,
      (neighbor) => neighbor.terrain.type === 'water'
    )
    const variant = waterTileVariant(mask, diagonals)

    return animatedSheetSpriteSpec(
      WATER_TILESET_FRAMES,
      variant.col,
      variant.row,
      {
        sheetCols: WATER_TILESET_LAYOUT.cols,
        sheetRows: WATER_TILESET_LAYOUT.rows
      }
    )
  }

  return spriteSpec(grassTileSrc)
}

function zoneSprite(cell) {
  if (!hasZone(cell)) {
    return null
  }

  if (cell.zone.development <= 0) {
    return transparentSpec(`zone-seed-${cell.zone.type}`, () => zoneSeedSvg(cell.zone.type))
  }

  const level = normalizedLevel(cell.zone.development)
  return transparentSpec(`zone-${cell.zone.type}-${level}`, () => zoneSvg(cell.zone.type, level))
}

function roadSprite(grid, row, col) {
  const mask = connectionMask(grid, row, col, (cell) => hasRoad(cell))
  const roadType = grid[row][col].road.type
  return transparentSpec(`road-${roadType}-${maskKey(mask)}`, () => roadSvg(mask, roadType))
}

function powerSprite(grid, row, col, cell) {
  if (cell.power.type === 'hydro') {
    return transparentSpec('power-hydro', hydroSvg)
  }

  const mask = connectionMask(
    grid,
    row,
    col,
    (neighbor) => neighbor.power.type === 'line' || neighbor.power.type === 'pole' || neighbor.power.type === 'hydro'
  )

  if (cell.power.type === 'pole') {
    return transparentSpec(`power-pole-${maskKey(mask)}`, () => powerSvg(mask, true))
  }

  if (cell.power.type === 'line') {
    return transparentSpec(`power-line-${maskKey(mask)}`, () => powerSvg(mask, false))
  }

  return null
}

function waterSprite(grid, row, col, cell) {
  const mask = connectionMask(
    grid,
    row,
    col,
    (neighbor) => neighbor.water.type === 'pipe' || neighbor.water.type === 'pump'
  )

  if (cell.water.type === 'pump') {
    return transparentSpec(`water-pump-${maskKey(mask)}`, () => pumpSvg(mask))
  }

  if (cell.water.type === 'pipe') {
    return transparentSpec(`water-pipe-${maskKey(mask)}`, () => pipeSvg(mask))
  }

  return null
}

function serviceSprite(row, col, cell) {
  const rootRow = cell.service.rootRow ?? row
  const rootCol = cell.service.rootCol ?? col
  const offsetRow = row - rootRow
  const offsetCol = col - rootCol

  return serviceSheetSpec(cell.service.type, cell.service.level, offsetCol, offsetRow)
}

export function spriteLayers(grid, row, col, options = {}) {
  const cell = grid[row][col]
  const animationFrame = options.animationFrame ?? 0

  return {
    ground: groundSprite(grid, row, col, animationFrame),
    terrainWater: null,
    road: hasRoad(cell) ? roadSprite(grid, row, col) : null,
    zone: hasZone(cell) ? zoneSprite(cell) : null,
    service: hasService(cell) ? serviceSprite(row, col, cell) : null,
    power: hasPower(cell) ? powerSprite(grid, row, col, cell) : null,
    water: hasWater(cell) ? waterSprite(grid, row, col, cell) : null
  }
}
