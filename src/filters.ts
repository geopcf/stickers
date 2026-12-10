/**
 * Filtres graphiques appliqués uniquement au visuel de fond.
 *
 * Chaque filtre est calculé dans un canvas hors-écran puis mis en cache, pour
 * ne pas ralentir l'aperçu pendant la saisie ou le déplacement des textes.
 * L'intensité est gérée par le rendu (mélange avec l'image d'origine), ce qui
 * permet de faire varier le curseur sans recalculer le filtre.
 */

export type FilterId =
  | 'none'
  | 'sepia'
  | 'mono'
  | 'contrast'
  | 'faded'
  | 'duotone-red'
  | 'duotone-night'
  | 'negative'
  | 'solarize'
  | 'poster'
  | 'stencil'
  | 'riso'
  | 'halftone'
  | 'hatching'
  | 'grain'
  | 'vignette'
  | 'pixelate'
  | 'kaleidoscope'
  | 'waves'

export const FILTER_OPTIONS: { value: FilterId; label: string }[] = [
  { value: 'none', label: 'Aucun' },
  { value: 'sepia', label: 'Sépia' },
  { value: 'mono', label: 'Noir & blanc' },
  { value: 'contrast', label: 'Contraste' },
  { value: 'faded', label: 'Délavé' },
  { value: 'duotone-red', label: 'Bichromie rouge' },
  { value: 'duotone-night', label: 'Bichromie nuit' },
  { value: 'negative', label: 'Négatif' },
  { value: 'solarize', label: 'Solarisation' },
  { value: 'poster', label: 'Sérigraphie' },
  { value: 'stencil', label: 'Pochoir' },
  { value: 'riso', label: 'Riso' },
  { value: 'halftone', label: 'Trame' },
  { value: 'hatching', label: 'Hachures' },
  { value: 'grain', label: 'Grain papier' },
  { value: 'vignette', label: 'Vignette' },
  { value: 'pixelate', label: 'Mosaïque' },
  { value: 'kaleidoscope', label: 'Kaléidoscope' },
  { value: 'waves', label: 'Ondulation' },
]

/** Filtres réalisables directement avec le filtre natif du canvas. */
const CSS_FILTERS: Partial<Record<FilterId, string>> = {
  sepia: 'sepia(0.9) contrast(1.04)',
  mono: 'grayscale(1) contrast(1.16)',
  contrast: 'contrast(1.3) saturate(1.08)',
  faded: 'saturate(0.45) brightness(1.1) contrast(0.9)',
}

/** Rampe de couleurs des bichromies (ombres → tons moyens → lumières). */
const DUOTONE_STOPS: Partial<Record<FilterId, [number, string][]>> = {
  'duotone-red': [
    [0, '#1A0204'],
    [0.42, '#B80510'],
    [0.78, '#E30613'],
    [1, '#F4F1EA'],
  ],
  'duotone-night': [
    [0, '#0B0B0B'],
    [0.5, '#1F2E50'],
    [0.82, '#8A93A8'],
    [1, '#F4F1EA'],
  ],
}

const HALFTONE_PAPER = '#F4F1EA'
const HALFTONE_INK = '#3B0A0D'

/** Cinq aplats de la charte, du plus sombre au plus clair. */
const POSTER_COLORS = ['#14090A', '#7A0210', '#E30613', '#E7D3BC', '#F4F1EA']

const STENCIL_PAPER = '#F4F1EA'
const STENCIL_INK = '#14090A'

const HATCHING_PAPER = '#F4F1EA'
const HATCHING_INK = '#1B0C0A'

interface Size {
  width: number
  height: number
}

function sourceSize(image: HTMLImageElement): Size {
  return { width: image.naturalWidth, height: image.naturalHeight }
}

/** Recadre la source en « cover » dans un rectangle cible. */
function drawCover(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  source: Size,
  width: number,
  height: number,
) {
  if (source.width <= 0 || source.height <= 0) return
  const scale = Math.max(width / source.width, height / source.height)
  const drawWidth = source.width * scale
  const drawHeight = source.height * scale
  ctx.drawImage(
    image,
    (width - drawWidth) / 2,
    (height - drawHeight) / 2,
    drawWidth,
    drawHeight,
  )
}

function parseColor(hex: string): [number, number, number] {
  const value = hex.replace('#', '')
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ]
}

function mixColor(from: number[], to: number[], ratio: number): number[] {
  return [
    from[0] + (to[0] - from[0]) * ratio,
    from[1] + (to[1] - from[1]) * ratio,
    from[2] + (to[2] - from[2]) * ratio,
  ]
}

/** Couleur de la rampe pour une luminance donnée (0 à 1). */
function rampColor(stops: [number, string][], luminance: number) {
  const colors = stops.map(([position, color]) => ({
    position,
    rgb: parseColor(color),
  }))
  if (luminance <= colors[0].position) return colors[0].rgb
  for (let i = 1; i < colors.length; i += 1) {
    if (luminance <= colors[i].position) {
      const previous = colors[i - 1]
      const current = colors[i]
      const span = current.position - previous.position || 1
      return mixColor(
        previous.rgb,
        current.rgb,
        (luminance - previous.position) / span,
      )
    }
  }
  return colors[colors.length - 1].rgb
}

/**
 * Bichromie : la luminance de chaque pixel est projetée sur une rampe de
 * couleurs de la charte. Rendu « affiche sérigraphiée » garanti.
 * Le filtre « Négatif » utilise la même rampe avec une luminance inversée.
 */
function applyRamp(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stops: [number, string][],
  invert = false,
) {
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  // Rampe précalculée (256 entrées) pour éviter un mélange par pixel.
  const ramp = new Uint8ClampedArray(256 * 3)
  for (let i = 0; i < 256; i += 1) {
    const [r, g, b] = rampColor(stops, i / 255)
    ramp[i * 3] = r
    ramp[i * 3 + 1] = g
    ramp[i * 3 + 2] = b
  }

  for (let i = 0; i < data.length; i += 4) {
    const luminance = Math.max(
      0,
      Math.min(
        255,
        Math.round(
          0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2],
        ),
      ),
    )
    const index = invert ? 255 - luminance : luminance
    data[i] = ramp[index * 3]
    data[i + 1] = ramp[index * 3 + 1]
    data[i + 2] = ramp[index * 3 + 2]
  }

  ctx.putImageData(image, 0, 0)
}

/** Trame : points d'encre dont le rayon dépend de la densité du visuel. */
function applyHalftone(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  const cell = Math.max(2, Math.round(Math.min(width, height) / 160))
  const columns = Math.ceil(width / cell)
  const rows = Math.ceil(height / cell)

  const sample = document.createElement('canvas')
  sample.width = columns
  sample.height = rows
  const sampleCtx = sample.getContext('2d')
  if (!sampleCtx) return
  sampleCtx.imageSmoothingEnabled = true
  sampleCtx.drawImage(ctx.canvas, 0, 0, columns, rows)
  const pixels = sampleCtx.getImageData(0, 0, columns, rows).data

  ctx.save()
  ctx.fillStyle = HALFTONE_PAPER
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = HALFTONE_INK
  for (let row = 0; row < rows; row += 1) {
    const offset = row % 2 === 0 ? 0 : cell / 2
    for (let column = 0; column < columns; column += 1) {
      const index = (row * columns + column) * 4
      const luminance =
        (0.2126 * pixels[index] +
          0.7152 * pixels[index + 1] +
          0.0722 * pixels[index + 2]) /
        255
      const radius = Math.sqrt(1 - luminance) * cell * 0.68
      if (radius < 0.25) continue
      ctx.beginPath()
      ctx.arc(
        column * cell + cell / 2 + offset,
        row * cell + cell / 2,
        radius,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
  }
  ctx.restore()
}

/**
 * Hachures : gravure au trait. Des lignes diagonales s'épaississent dans les
 * ombres et disparaissent dans les lumières.
 */
function applyHatching(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  const spacing = Math.max(3, Math.round(Math.min(width, height) / 110))
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  const paper = parseColor(HATCHING_PAPER)
  const ink = parseColor(HATCHING_INK)

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4
      const luminance =
        (0.2126 * data[index] +
          0.7152 * data[index + 1] +
          0.0722 * data[index + 2]) /
        255
      const thickness = (1 - luminance) * spacing * 1.05
      const dark = (x + y) % spacing < thickness
      const color = dark ? ink : paper
      data[index] = color[0]
      data[index + 1] = color[1]
      data[index + 2] = color[2]
      data[index + 3] = 255
    }
  }

  ctx.putImageData(image, 0, 0)
}

/**
 * Sérigraphie : posterisation sur cinq aplats de la charte, du noir profond
 * au crème. Le rendu est volontairement dur, comme une impression en couches.
 */
function applyPoster(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  const palette = POSTER_COLORS.map(parseColor)

  for (let i = 0; i < data.length; i += 4) {
    const luminance =
      (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255
    const level = Math.min(
      palette.length - 1,
      Math.max(0, Math.round(luminance * (palette.length - 1))),
    )
    const color = palette[level]
    data[i] = color[0]
    data[i + 1] = color[1]
    data[i + 2] = color[2]
  }

  ctx.putImageData(image, 0, 0)
}

/** Pochoir : deux tons francs, comme une découpe au cutter. */
function applyStencil(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  const paper = parseColor(STENCIL_PAPER)
  const ink = parseColor(STENCIL_INK)
  const threshold = 0.52

  for (let i = 0; i < data.length; i += 4) {
    const luminance =
      (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255
    const color = luminance > threshold ? paper : ink
    data[i] = color[0]
    data[i + 1] = color[1]
    data[i + 2] = color[2]
  }

  ctx.putImageData(image, 0, 0)
}

/**
 * Riso : décalage des canaux rouge et bleu, comme un mauvais repérage
 * d'impression. Les bords se teintent de franges colorées.
 */
function applyRiso(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const source = ctx.getImageData(0, 0, width, height)
  const data = source.data
  const out = ctx.createImageData(width, height)
  const pixels = out.data
  const offsetX = Math.max(2, Math.round(width / 260))
  const offsetY = Math.max(1, Math.round(offsetX / 2))

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4
      const redX = Math.min(width - 1, x + offsetX)
      const blueY = Math.min(height - 1, y + offsetY)
      const blueX = Math.max(0, x - offsetX)
      const redIndex = (y * width + redX) * 4
      const blueIndex = (blueY * width + blueX) * 4

      pixels[index] = data[redIndex]
      pixels[index + 1] = data[index + 1]
      pixels[index + 2] = data[blueIndex + 2]
      pixels[index + 3] = 255
    }
  }

  ctx.putImageData(out, 0, 0)
}

/** Solarisation : les hautes lumières sont inversées, l'image devient étrange. */
function applySolarize(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data

  for (let i = 0; i < data.length; i += 4) {
    const luminance =
      (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255
    if (luminance > 0.55) {
      data[i] = 255 - data[i]
      data[i + 1] = 255 - data[i + 1]
      data[i + 2] = 255 - data[i + 2]
    }
  }

  ctx.putImageData(image, 0, 0)
}

/** Grain fin, façon impression sur papier, tuilé pour rester léger. */
function applyGrain(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const tile = document.createElement('canvas')
  tile.width = 128
  tile.height = 128
  const tileCtx = tile.getContext('2d')
  if (!tileCtx) return
  const noise = tileCtx.createImageData(tile.width, tile.height)
  const data = noise.data
  for (let i = 0; i < data.length; i += 4) {
    const value = 100 + Math.random() * 100
    data[i] = value
    data[i + 1] = value
    data[i + 2] = value
    data[i + 3] = 255
  }
  tileCtx.putImageData(noise, 0, 0)

  const pattern = ctx.createPattern(tile, 'repeat')
  if (!pattern) return
  ctx.save()
  ctx.globalCompositeOperation = 'overlay'
  ctx.globalAlpha = 0.4
  ctx.fillStyle = pattern
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

/** Vignette sombre qui recentre le regard sur le texte. */
function applyVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  const centerX = width / 2
  const centerY = height / 2
  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    Math.min(width, height) * 0.32,
    centerX,
    centerY,
    Math.hypot(width, height) * 0.62,
  )
  gradient.addColorStop(0, 'rgba(11, 11, 11, 0)')
  gradient.addColorStop(0.65, 'rgba(11, 11, 11, 0.28)')
  gradient.addColorStop(1, 'rgba(11, 11, 11, 0.82)')
  ctx.save()
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

/** Mosaïque : pixelisation franche, l'image devient une grille de blocs. */
function applyPixelate(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  const block = Math.max(4, Math.round(Math.min(width, height) / 44))
  const columns = Math.max(1, Math.round(width / block))
  const rows = Math.max(1, Math.round(height / block))

  const small = document.createElement('canvas')
  small.width = columns
  small.height = rows
  const smallCtx = small.getContext('2d')
  if (!smallCtx) return
  smallCtx.drawImage(ctx.canvas, 0, 0, columns, rows)

  ctx.clearRect(0, 0, width, height)
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.filter = 'saturate(1.15) contrast(1.06)'
  ctx.drawImage(small, 0, 0, width, height)
  ctx.restore()
}

/** Kaléidoscope : les quatre quadrants sont mis en miroir. */
function applyKaleidoscope(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  const source = document.createElement('canvas')
  source.width = width
  source.height = height
  const sourceCtx = source.getContext('2d')
  if (!sourceCtx) return
  sourceCtx.drawImage(ctx.canvas, 0, 0)

  const halfWidth = width / 2
  const halfHeight = height / 2
  ctx.clearRect(0, 0, width, height)

  const quadrants: [number, number, number, number][] = [
    [0, 0, 1, 1],
    [width, 0, -1, 1],
    [0, height, 1, -1],
    [width, height, -1, -1],
  ]
  for (const [x, y, scaleX, scaleY] of quadrants) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scaleX, scaleY)
    ctx.drawImage(
      source,
      0,
      0,
      halfWidth,
      halfHeight,
      0,
      0,
      halfWidth,
      halfHeight,
    )
    ctx.restore()
  }
}

/** Ondulation : chaque ligne est décalée en sinus, comme un drapeau agité. */
function applyWaves(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const source = ctx.getImageData(0, 0, width, height)
  const data = source.data
  const out = ctx.createImageData(width, height)
  const pixels = out.data
  const amplitude = width * 0.03
  const period = Math.max(1, height / 5.5)

  for (let y = 0; y < height; y += 1) {
    const shift = Math.sin((y / period) * Math.PI * 2) * amplitude
    for (let x = 0; x < width; x += 1) {
      const sourceX = Math.max(0, Math.min(width - 1, Math.round(x + shift)))
      const sourceIndex = (y * width + sourceX) * 4
      const index = (y * width + x) * 4
      pixels[index] = data[sourceIndex]
      pixels[index + 1] = data[sourceIndex + 1]
      pixels[index + 2] = data[sourceIndex + 2]
      pixels[index + 3] = 255
    }
  }

  ctx.putImageData(out, 0, 0)
}

/**
 * Rend l'image filtrée à la taille demandée (aperçu comme export).
 * `none` renvoie simplement l'image recadrée ; `null` si l'image n'est pas
 * encore décodée.
 */
export function renderFilteredImage(
  image: HTMLImageElement,
  filter: FilterId,
  width: number,
  height: number,
): HTMLCanvasElement | null {
  if (width <= 0 || height <= 0) return null
  const source = sourceSize(image)
  if (source.width <= 0 || source.height <= 0) return null

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const cssFilter = CSS_FILTERS[filter]
  if (cssFilter) ctx.filter = cssFilter
  drawCover(ctx, image, source, width, height)
  ctx.filter = 'none'

  const duotone = DUOTONE_STOPS[filter]
  if (duotone) applyRamp(ctx, width, height, duotone)
  else if (filter === 'negative')
    applyRamp(ctx, width, height, DUOTONE_STOPS['duotone-red']!, true)
  else if (filter === 'halftone') applyHalftone(ctx, width, height)
  else if (filter === 'hatching') applyHatching(ctx, width, height)
  else if (filter === 'poster') applyPoster(ctx, width, height)
  else if (filter === 'stencil') applyStencil(ctx, width, height)
  else if (filter === 'riso') applyRiso(ctx, width, height)
  else if (filter === 'solarize') applySolarize(ctx, width, height)
  else if (filter === 'grain') applyGrain(ctx, width, height)
  else if (filter === 'vignette') applyVignette(ctx, width, height)
  else if (filter === 'pixelate') applyPixelate(ctx, width, height)
  else if (filter === 'kaleidoscope') applyKaleidoscope(ctx, width, height)
  else if (filter === 'waves') applyWaves(ctx, width, height)

  return canvas
}

const MAX_CACHE_PER_IMAGE = 4

/** Cache des filtres pleine résolution, par image et par filtre (LRU simple). */
const cache = new WeakMap<HTMLImageElement, Map<FilterId, HTMLCanvasElement>>()

export function getFilteredImage(
  image: HTMLImageElement,
  filter: FilterId,
): HTMLCanvasElement | null {
  if (filter === 'none') return null
  const source = sourceSize(image)
  if (source.width <= 0 || source.height <= 0) return null

  let entries = cache.get(image)
  if (!entries) {
    entries = new Map()
    cache.set(image, entries)
  }

  const cached = entries.get(filter)
  if (cached) {
    entries.delete(filter)
    entries.set(filter, cached)
    return cached
  }

  const rendered = renderFilteredImage(
    image,
    filter,
    source.width,
    source.height,
  )
  if (!rendered) return null
  entries.set(filter, rendered)
  if (entries.size > MAX_CACHE_PER_IMAGE) {
    const oldest = entries.keys().next().value
    if (oldest) entries.delete(oldest)
  }
  return rendered
}
