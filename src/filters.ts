/**
 * Filtres graphiques appliqués uniquement au visuel de fond.
 *
 * Chaque filtre est calculé dans un canvas hors-écran puis mis en cache, pour
 * ne pas ralentir l'aperçu pendant la saisie ou le déplacement des textes.
 * L'intensité est gérée par le rendu (mélange avec l'image d'origine), ce qui
 * permet de faire varier le curseur sans recalculer le filtre.
 *
 * La famille s'articule autour de la « Bichromie rouge » et de la
 * « Sérigraphie » (réglable : encre complémentaire, aplats, densité), et se
 * prolonge par des textures procédurales discrètes (papier, béton) qui
 * restent lisibles sur un fond uni.
 */

export type FilterId =
  | 'none'
  | 'duotone-red'
  | 'duotone-red-inverted'
  | 'poster'
  | 'paper'
  | 'concrete'

export type PosterAccent =
  | 'red'
  | 'orange'
  | 'gold'
  | 'teal'
  | 'navy'
  | 'rose'
  | 'plum'
  | 'white'
  | 'black'

export const POSTER_ACCENTS: {
  value: PosterAccent
  label: string
  color: string
}[] = [
  { value: 'red', label: 'Rouge', color: '#E30613' },
  { value: 'orange', label: 'Orange', color: '#F4971C' },
  { value: 'gold', label: 'Jaune doré', color: '#E9B949' },
  { value: 'teal', label: 'Bleu-vert', color: '#138277' },
  { value: 'navy', label: 'Bleu nuit', color: '#1F2E50' },
  { value: 'rose', label: 'Rose', color: '#E8A0AC' },
  { value: 'plum', label: 'Prune', color: '#5B3A63' },
  { value: 'white', label: 'Blanc', color: '#F4F1EA' },
  { value: 'black', label: 'Noir', color: '#0B0B0B' },
]

export interface PosterOptions {
  accent: PosterAccent
  /** Nombre d'aplats de la sérigraphie (3 à 7). */
  levels: number
  /** Part d'encre complémentaire dans les ombres (0 à 1). */
  density: number
}

export const DEFAULT_POSTER_OPTIONS: PosterOptions = {
  accent: 'red',
  levels: 5,
  density: 0.6,
}

export const FILTER_OPTIONS: { value: FilterId; label: string }[] = [
  { value: 'none', label: 'Aucun' },
  { value: 'duotone-red', label: 'Bichromie rouge' },
  { value: 'duotone-red-inverted', label: 'Bichromie inversée' },
  { value: 'poster', label: 'Sérigraphie' },
  { value: 'paper', label: 'Papier' },
  { value: 'concrete', label: 'Béton' },
]

/** Papier crème et encre rouge de la charte. */
const PAPER = '#F4F1EA'
const INK = '#E30613'
const SHADOW = '#0B0B0B'

/** Rampe signature : ombres brûlées, rouge PCF, lumière crème. */
const RED_RAMP: [number, string][] = [
  [0, '#1A0204'],
  [0.42, '#B80510'],
  [0.78, INK],
  [1, PAPER],
]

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

/** Luminance perçue d'un pixel (0 à 1). */
function pixelLuminance(data: Uint8ClampedArray, index: number) {
  return (
    (0.2126 * data[index] +
      0.7152 * data[index + 1] +
      0.0722 * data[index + 2]) /
    255
  )
}

/** Rampe précalculée (256 entrées) pour éviter un mélange par pixel. */
function rampTable(stops: [number, string][]) {
  const table = new Uint8ClampedArray(256 * 3)
  for (let i = 0; i < 256; i += 1) {
    const [r, g, b] = rampColor(stops, i / 255)
    table[i * 3] = r
    table[i * 3 + 1] = g
    table[i * 3 + 2] = b
  }
  return table
}

/**
 * Bichromie : la luminance de chaque pixel est projetée sur une rampe de
 * couleurs de la charte. Rendu « affiche sérigraphiée » garanti.
 * `inverted` retourne la rampe pour un rendu en négatif.
 */
function applyRamp(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stops: [number, string][],
  inverted = false,
) {
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  const ramp = rampTable(stops)

  for (let i = 0; i < data.length; i += 4) {
    const value = Math.round(pixelLuminance(data, i) * 255)
    const index = inverted ? 255 - value : value
    data[i] = ramp[index * 3]
    data[i + 1] = ramp[index * 3 + 1]
    data[i + 2] = ramp[index * 3 + 2]
  }

  ctx.putImageData(image, 0, 0)
}

/** Couleur moyenne du visuel, utilisée pour teinter les aplats du pochoir. */
function averageColor(data: Uint8ClampedArray): [number, number, number] {
  let red = 0
  let green = 0
  let blue = 0
  for (let i = 0; i < data.length; i += 4) {
    red += data[i]
    green += data[i + 1]
    blue += data[i + 2]
  }
  const count = data.length / 4 || 1
  return [red / count, green / count, blue / count]
}

/** Luminance perçue d'une couleur RGB (0 à 1). */
function colorLuminance(color: number[]) {
  return (0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2]) / 255
}

/** Échantillonne une rampe de couleurs à une position (0 à 1). */
function sampleRamp(keys: number[][], position: number) {
  const scaled = position * (keys.length - 1)
  const index = Math.min(keys.length - 2, Math.floor(scaled))
  return mixColor(keys[index], keys[index + 1], scaled - index)
}

/**
 * Sérigraphie : les tons sont réduits à des aplats francs. La palette est
 * d'abord une rampe monochrome de la couleur dominante du visuel (du plus
 * sombre au papier), dans laquelle l'encre complémentaire est dosée : forte
 * dans les ombres, nulle dans les lumières. Le fond garde donc sa dominante
 * et l'encre vient seulement la teinter.
 *
 * `levels` règle le nombre d'aplats, `density` la part d'encre.
 */
function applyPoster(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: PosterOptions,
) {
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data

  const accent =
    POSTER_ACCENTS.find((option) => option.value === options.accent)?.color ??
    INK
  const accentRgb = parseColor(accent)
  const average = averageColor(data)
  const paper = parseColor(PAPER)
  const shadow = parseColor(SHADOW)

  // Rampe de base : la dominante du visuel, de l'ombre au papier.
  const base = [
    mixColor(average, shadow, 0.7),
    mixColor(average, shadow, 0.3),
    mixColor(average, paper, 0.25),
    mixColor(average, paper, 0.6),
    mixColor(average, paper, 0.9),
  ].sort((a, b) => colorLuminance(a) - colorLuminance(b))

  const count = Math.max(2, Math.min(8, Math.round(options.levels)))
  const density = Math.max(0, Math.min(1, options.density))

  const palette = Array.from({ length: count }, (_, index) => {
    const position = index / (count - 1)
    const tone = sampleRamp(base, position)
    // L'encre s'efface à mesure que les tons s'éclaircissent.
    const weight = density * (1 - position) ** 2
    return mixColor(tone, accentRgb, weight)
  }).sort((a, b) => colorLuminance(a) - colorLuminance(b))

  const levels = palette.length - 1
  for (let i = 0; i < data.length; i += 4) {
    const level = Math.max(
      0,
      Math.min(levels, Math.round(pixelLuminance(data, i) * levels)),
    )
    const color = palette[level]
    data[i] = color[0]
    data[i + 1] = color[1]
    data[i + 2] = color[2]
  }

  ctx.putImageData(image, 0, 0)
}

/** Bruit de valeur déterministe (0 à 1), pour les textures procédurales. */
function hashNoise(x: number, y: number, seed: number) {
  let hash =
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177)
  hash ^= hash >>> 16
  return (hash >>> 0) / 4294967296
}

/** Bruit lissé entre quatre sommets entiers. */
function smoothNoise(x: number, y: number, seed: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const a = hashNoise(xi, yi, seed)
  const b = hashNoise(xi + 1, yi, seed)
  const c = hashNoise(xi, yi + 1, seed)
  const d = hashNoise(xi + 1, yi + 1, seed)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

/** Bruit fractal (plusieurs octaves), normalisé de 0 à 1. */
function fbm(x: number, y: number, octaves: number, seed: number) {
  let total = 0
  let amplitude = 0.5
  let frequency = 1
  let maximum = 0
  for (let i = 0; i < octaves; i += 1) {
    total += smoothNoise(x * frequency, y * frequency, seed + i) * amplitude
    maximum += amplitude
    frequency *= 2
    amplitude *= 0.5
  }
  return total / maximum
}

type TextureShade = (
  x: number,
  y: number,
  scale: number,
  red: number,
  green: number,
  blue: number,
  delta: number[],
) => void

/**
 * Applique une texture procédurale au visuel : la fonction `shade` remplit
 * `delta` avec l'écart à ajouter à chaque canal. L'échelle est relative à la
 * taille du rendu pour que l'aperçu et l'export soient identiques.
 */
function applyTexture(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  shade: TextureShade,
) {
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  const scale = Math.min(width, height) / 300
  const delta = [0, 0, 0]

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4
      shade(x, y, scale, data[index], data[index + 1], data[index + 2], delta)
      data[index] = Math.max(0, Math.min(255, data[index] + delta[0]))
      data[index + 1] = Math.max(0, Math.min(255, data[index + 1] + delta[1]))
      data[index + 2] = Math.max(0, Math.min(255, data[index + 2] + delta[2]))
    }
  }

  ctx.putImageData(image, 0, 0)
}

/**
 * Papier : fibres étirées horizontalement et grain fin, légèrement chaud,
 * comme une feuille d'impression.
 */
function applyPaper(ctx: CanvasRenderingContext2D, width: number, height: number) {
  applyTexture(ctx, width, height, (x, y, scale, _r, _g, _b, delta) => {
    const fibers = fbm(x / (7 * scale), y / (1.6 * scale), 3, 11) - 0.5
    const grain = fbm(x / (1.8 * scale), y / (1.8 * scale), 2, 23) - 0.5
    const value = fibers * 26 + grain * 18
    delta[0] = value * 1.04
    delta[1] = value
    delta[2] = value * 0.92
  })
}

/**
 * Béton : grandes taches diffuses et grain serré, avec une légère
 * désaturation, comme un mur de ciment brut.
 */
function applyConcrete(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  applyTexture(ctx, width, height, (x, y, scale, red, green, blue, delta) => {
    const stain = fbm(x / (110 * scale), y / (110 * scale), 4, 37) - 0.5
    const grain = fbm(x / (2.4 * scale), y / (2.4 * scale), 3, 51) - 0.5
    const value = stain * 64 + grain * 24
    const gray = 0.2126 * red + 0.7152 * green + 0.0722 * blue
    delta[0] = value + (gray - red) * 0.18
    delta[1] = value + (gray - green) * 0.18
    delta[2] = value + (gray - blue) * 0.18
  })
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
  poster: PosterOptions = DEFAULT_POSTER_OPTIONS,
): HTMLCanvasElement | null {
  if (width <= 0 || height <= 0) return null
  const source = sourceSize(image)
  if (source.width <= 0 || source.height <= 0) return null

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  drawCover(ctx, image, source, width, height)

  switch (filter) {
    case 'duotone-red':
      applyRamp(ctx, width, height, RED_RAMP)
      break
    case 'duotone-red-inverted':
      applyRamp(ctx, width, height, RED_RAMP, true)
      break
    case 'poster':
      applyPoster(ctx, width, height, poster)
      break
    case 'paper':
      applyPaper(ctx, width, height)
      break
    case 'concrete':
      applyConcrete(ctx, width, height)
      break
  }

  return canvas
}

const MAX_CACHE_PER_IMAGE = 4

/** Clé de cache : la sérigraphie dépend aussi de ses réglages. */
function cacheKey(filter: FilterId, poster: PosterOptions) {
  return filter === 'poster'
    ? `${filter}:${poster.accent}:${poster.levels}:${poster.density}`
    : filter
}

/** Cache des filtres pleine résolution, par image et par réglage (LRU simple). */
const cache = new WeakMap<HTMLImageElement, Map<string, HTMLCanvasElement>>()

export function getFilteredImage(
  image: HTMLImageElement,
  filter: FilterId,
  poster: PosterOptions = DEFAULT_POSTER_OPTIONS,
): HTMLCanvasElement | null {
  if (filter === 'none') return null
  const source = sourceSize(image)
  if (source.width <= 0 || source.height <= 0) return null

  let entries = cache.get(image)
  if (!entries) {
    entries = new Map()
    cache.set(image, entries)
  }

  const key = cacheKey(filter, poster)
  const cached = entries.get(key)
  if (cached) {
    entries.delete(key)
    entries.set(key, cached)
    return cached
  }

  const rendered = renderFilteredImage(
    image,
    filter,
    source.width,
    source.height,
    poster,
  )
  if (!rendered) return null
  entries.set(key, rendered)
  if (entries.size > MAX_CACHE_PER_IMAGE) {
    const oldest = entries.keys().next().value
    if (oldest) entries.delete(oldest)
  }
  return rendered
}
