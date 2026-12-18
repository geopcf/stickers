import { getFilteredImage, type FilterId, type PosterAccent } from './filters'

export type Format = '1:1' | '4:5' | '9:16'
/** Signature de bas de visuel : section PCF ou cartographe encarté. */
export type Identity = 'pcf' | 'cartographe' | 'roussel'
/** Alignement horizontal d'un texte dans la zone de contenu. */
export type TextAlign = 'left' | 'center' | 'right'
export type TextBackground =
  | 'black'
  | 'cream'
  | 'sand'
  | 'navy'
  | 'red'
  | 'orange'
  | 'teal'
  | 'gold'
  | 'sky'
  | 'forest'
  | 'burgundy'
  | 'rose'
  | 'plum'
  | 'slate'

/** Couleur d'aplat : teinte de la palette ou couleur libre (« #rrggbb »). */
export type TextBackgroundValue = TextBackground | `#${string}`

export const TEXT_BACKGROUND_OPTIONS: {
  value: TextBackground
  label: string
  color: string
}[] = [
  { value: 'black', label: 'Noir', color: '#0B0B0B' },
  { value: 'cream', label: 'Crème', color: '#F4F1EA' },
  { value: 'sand', label: 'Sable', color: '#E7D3BC' },
  { value: 'navy', label: 'Bleu nuit', color: '#1F2E50' },
  { value: 'red', label: 'Rouge', color: '#E30613' },
  { value: 'orange', label: 'Orange', color: '#F4971C' },
  { value: 'teal', label: 'Bleu-vert', color: '#138277' },
  // Complémentaires, appariées deux à deux : doré/prune, ciel/bordeaux,
  // forêt/rose, puis l'ardoise comme neutre.
  { value: 'gold', label: 'Jaune doré', color: '#E9B949' },
  { value: 'plum', label: 'Prune', color: '#5B3A63' },
  { value: 'sky', label: 'Bleu ciel', color: '#8FB8D8' },
  { value: 'burgundy', label: 'Bordeaux', color: '#7E1F2D' },
  { value: 'forest', label: 'Vert forêt', color: '#2C5F45' },
  { value: 'rose', label: 'Rose', color: '#E8A0AC' },
  { value: 'slate', label: 'Gris ardoise', color: '#4A5568' },
]

export interface TextTransform {
  x: number
  y: number
  /** Échelle uniforme du bloc (poignées du cadre). */
  scale: number
  /** Multiplicateur de la taille de police : le texte se recompose. */
  fontScale: number
}

/** Décalage et échelle d'un élément de la signature du bas (logo ou email). */
export interface FooterTransform {
  x: number
  y: number
  scale: number
}

/** Image ajoutée par-dessus le visuel, déplaçable et redimensionnable. */
export interface OverlayImage {
  id: number
  image: HTMLImageElement
  /** Décalage du centre par rapport au centre du visuel. */
  x: number
  y: number
  /** Taille de base, avant échelle. */
  width: number
  height: number
  scale: number
}

/** Éléments sélectionnables dans l'aperçu. */
export type SelectableKey =
  | 'title'
  | 'subtitle'
  | 'note'
  | 'footerLogo'
  | 'footerEmail'

export interface Design {
  title: string
  subtitle: string
  note: string
  format: Format
  identity: Identity
  highlightTitle: boolean
  highlightSubtitle: boolean
  highlightNote: boolean
  uppercaseTitle: boolean
  uppercaseSubtitle: boolean
  uppercaseNote: boolean
  shadowTitle: boolean
  shadowSubtitle: boolean
  shadowNote: boolean
  alignTitle: TextAlign
  alignSubtitle: TextAlign
  alignNote: TextAlign
  /** Inclinaison de la première ligne du titre, en degrés. */
  titleAngle: number
  /** Inclinaison du bloc sous-titre, en degrés. */
  subtitleAngle: number
  titleBackground: TextBackgroundValue
  subtitleBackground: TextBackgroundValue
  noteBackground: TextBackgroundValue
  titleTransform: TextTransform
  subtitleTransform: TextTransform
  noteTransform: TextTransform
  /** Filtre appliqué au visuel de fond (jamais au texte ni au logo). */
  backgroundFilter: FilterId
  /** Intensité du filtre, de 0 (image d'origine) à 1 (filtre complet). */
  filterIntensity: number
  /** Réglage contextuel des filtres à texture (0 à 1). */
  filterEffect: number
  /** Encre complémentaire de la sérigraphie. */
  posterAccent: PosterAccent
  /** Nombre d'aplats de la sérigraphie. */
  posterLevels: number
  /** Part d'encre complémentaire dans les ombres (0 à 1). */
  posterDensity: number
  /** Signature du bas : logo affiché, email affiché et leurs réglages. */
  showFooterLogo: boolean
  showFooterEmail: boolean
  footerLogoTransform: FooterTransform
  footerEmailTransform: FooterTransform
  /** Opacité de la signature, de 0 (invisible) à 1 (pleine). */
  footerLogoOpacity: number
  footerEmailOpacity: number
}

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export interface RenderResult {
  titleBox: Box | null
  subtitleBox: Box | null
  noteBox: Box | null
  footerLogoBox: Box | null
  footerEmailBox: Box | null
  titleMaxScale: number
  subtitleMaxScale: number
  noteMaxScale: number
  footerLogoMaxScale: number
  footerEmailMaxScale: number
  /** Taille de police réellement rendue (après échelle uniforme). */
  titleFontSize: number
  subtitleFontSize: number
  noteFontSize: number
}

export interface RenderAssets {
  background?: HTMLImageElement | null
  logo?: HTMLImageElement | null
  logo2?: HTMLImageElement | null
}

export interface RenderOptions {
  selected?: SelectableKey | null
  showGuides?: boolean
  /** Fond uni : le voile sombre n'est posé que si un texte est nu. */
  plainBackground?: boolean
  /** Aligne le fond en bas sur toute la largeur au lieu de le recadrer au centre. */
  backgroundAlign?: 'center' | 'bottom'
  /** Couleur de complément au-dessus d'un fond aligné en bas. */
  backgroundFill?: string
  /** Facteur de résolution du rendu (1 = taille d'export standard, 2 = HD). */
  pixelRatio?: number
}

export const DIMENSIONS: Record<Format, { width: number; height: number }> = {
  '1:1': { width: 1080, height: 1080 },
  '4:5': { width: 1080, height: 1350 },
  '9:16': { width: 1080, height: 1920 },
}

/** Marge de sécurité pour le déplacement libre des textes. */
export const SAFE_MARGIN = 24

/** Décalage du cadre de sélection dessiné autour d'un bloc de texte. */
export const SELECTION_PAD = 10

// Charte graphique — rouge PCF, crème, sable, bleu nuit, orange et bleu-vert,
// étendus de teintes complémentaires (doré, bleu ciel, vert forêt, bordeaux,
// rose, prune et ardoise) pour varier les fonds et les aplats de texte.
const RED = '#E30613'
const LIGHT = '#F4F1EA'
const SAND = '#E7D3BC'
const NIGHT = '#1F2E50'
const ORANGE = '#F4971C'
const TEAL = '#138277'
const GOLD = '#E9B949'
const SKY = '#8FB8D8'
const FOREST = '#2C5F45'
const BURGUNDY = '#7E1F2D'
const ROSE = '#E8A0AC'
const PLUM = '#5B3A63'
const SLATE = '#4A5568'
/** Noir légèrement translucent : les visuels respirent sous les aplats. */
const PANEL = 'rgba(11, 11, 11, 0.9)'

const TITLE_FAMILY = 'Impact, "Anton", "Arial Narrow", sans-serif'
const SUBTITLE_FAMILY = TITLE_FAMILY
const UI_FAMILY = '"Inter", system-ui, sans-serif'

/** Couleurs des aplats posés derrière le titre et le sous-titre. */
const TEXT_BACKGROUND_MAP: Record<
  TextBackground,
  { fill: string; text: string }
> = {
  black: { fill: PANEL, text: LIGHT },
  cream: { fill: LIGHT, text: '#0B0B0B' },
  sand: { fill: SAND, text: NIGHT },
  navy: { fill: NIGHT, text: LIGHT },
  red: { fill: RED, text: LIGHT },
  orange: { fill: ORANGE, text: NIGHT },
  teal: { fill: TEAL, text: LIGHT },
  gold: { fill: GOLD, text: NIGHT },
  sky: { fill: SKY, text: NIGHT },
  forest: { fill: FOREST, text: LIGHT },
  burgundy: { fill: BURGUNDY, text: LIGHT },
  rose: { fill: ROSE, text: '#0B0B0B' },
  plum: { fill: PLUM, text: LIGHT },
  slate: { fill: SLATE, text: LIGHT },
}

/** Encre de texte lisible (noir ou crème) sur une couleur de fond libre. */
function readableInk(hex: string) {
  const clean = hex.replace('#', '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((char) => char + char)
          .join('')
      : clean
  const value = Number.parseInt(full, 16)
  if (!Number.isFinite(value)) return LIGHT

  const [r, g, b] = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map(
    (channel) => {
      const ratio = channel / 255
      return ratio <= 0.03928
        ? ratio / 12.92
        : ((ratio + 0.055) / 1.055) ** 2.4
    },
  )
  const luminance = r * 0.2126 + g * 0.7152 + b * 0.0722
  return luminance > 0.4 ? '#0B0B0B' : LIGHT
}

/** Aplat et encre de texte pour une teinte de la palette ou une couleur libre. */
export function textBackgroundTheme(value: TextBackgroundValue) {
  if (value.startsWith('#')) {
    return { fill: value, text: readableInk(value) }
  }
  return TEXT_BACKGROUND_MAP[value as TextBackground]
}

const EMAIL = 'section.briesenart@seineetmarne.pcf.fr'
const CARTOGRAPHE_CAPTION = 'Cartographe encarté'

const FOOTER_SIZE = 26

const CONTENT_X = 84
const CONTENT_TOP = 64

// Logo de la section + email, posés directement sur le bas du visuel.
const LOGO_AREA_HEIGHT = 320
const LOGO_WIDTH = 296
const LOGO_RATIO_FALLBACK = 0.645

// Fond de secours si le visuel choisi n'est pas encore chargé.
const SUNBURST_RAYS = 30
const SUNBURST_WIDTHS = [0.33, 0.24, 0.3, 0.21, 0.28, 0.23]

const SUB_GAP = 24
const SUB_LINE_HEIGHT = 1.35
const SUB_PAD_X = 28
const SUB_PAD_Y = 14
/** Lignes de sous-titre autorisées, comme pour le titre et la note. */
const SUBTITLE_MAX_LINES: Record<Format, number> = {
  '1:1': 3,
  '4:5': 4,
  '9:16': 6,
}

const NOTE_GAP = 14
const NOTE_PAD_X = 18
const NOTE_PAD_Y = 8
/** Lignes de note autorisées selon la hauteur du format. */
const NOTE_MAX_LINES: Record<Format, number> = {
  '1:1': 3,
  '4:5': 4,
  '9:16': 6,
}

const TITLE_LINE_HEIGHT = 0.98
const TITLE_PAD_X = 36
const TITLE_PAD_Y = 20
/** Nombre de lignes de titre autorisées, plus généreux sur les formats hauts. */
const TITLE_MAX_LINES: Record<Format, number> = {
  '1:1': 9,
  '4:5': 10,
  '9:16': 14,
}
/** Léger chevauchement entre les lignes du titre. */
const TITLE_LINE_GAP = -10
/** Angle par défaut de la ligne du haut du titre (en degrés). */
export const DEFAULT_TITLE_ANGLE = -2.5
/** Angle par défaut du bloc sous-titre (en degrés). */
export const DEFAULT_SUBTITLE_ANGLE = 0

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string }

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

/** Apostrophe typographique pour un rendu plus soigné en capitales. */
function smartApostrophes(text: string) {
  return text.replace(/'/g, '’')
}

/** Normalise les espaces sans écraser les retours à la ligne explicites. */
function normalizeText(text: string) {
  return text
    .replace(/\r\n?/g, '\n')
    // Les séquences tapées « \n » et « \N » forcent un saut de ligne.
    .replace(/\\[nN]/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .trim()
}

/**
 * Casse d'un texte : MAJUSCULES si demandé, sinon minuscules avec une
 * majuscule à la première lettre.
 */
function textInCase(text: string, uppercase: boolean) {
  if (uppercase) return text.toUpperCase()

  const lower = text.toLowerCase()
  const first = lower.search(/\p{L}/u)
  if (first < 0) return lower
  return (
    lower.slice(0, first) +
    lower.charAt(first).toUpperCase() +
    lower.slice(first + 1)
  )
}

function setFont(
  ctx: Ctx,
  size: number,
  weight: number,
  family: string,
  trackingEm = 0,
) {
  ctx.font = `${weight} ${size}px ${family}`
  ctx.letterSpacing = trackingEm ? `${size * trackingEm}px` : '0px'
}

/**
 * Décalage vertical de la ligne de base pour centrer optiquement l'encre du
 * texte. `textBaseline = 'middle'` dépend des métriques de la police : le
 * texte est plus ou moins haut selon que le navigateur utilise Impact, Anton
 * ou une police de secours (cas fréquent sur mobile). Ce calcul garantit le
 * même alignement dans l'aplat, quel que soit le rendu de la police.
 */
function inkCenterOffset(ctx: Ctx, lines: string[]) {
  let ascent = 0
  let descent = 0
  for (const line of lines) {
    const metrics = ctx.measureText(line)
    ascent = Math.max(ascent, metrics.actualBoundingBoxAscent)
    descent = Math.max(descent, metrics.actualBoundingBoxDescent)
  }
  return (ascent - descent) / 2
}

function fillRoundedRect(
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, width, height, radius)
  } else {
    ctx.rect(x, y, width, height)
  }
  ctx.fill()
}

/** Rayons rouges sur fond crème, d'après `images/avatar.jpg`. */
function drawSunburst(ctx: Ctx, cx: number, cy: number, radius: number) {
  const step = (Math.PI * 2) / SUNBURST_RAYS

  ctx.save()
  ctx.fillStyle = LIGHT
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2)

  ctx.fillStyle = RED
  for (let i = 0; i < SUNBURST_RAYS; i += 1) {
    const angle = -Math.PI / 2 + i * step
    const half = step * SUNBURST_WIDTHS[i % SUNBURST_WIDTHS.length]
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(
      cx + Math.cos(angle - half) * radius,
      cy + Math.sin(angle - half) * radius,
    )
    ctx.lineTo(
      cx + Math.cos(angle + half) * radius,
      cy + Math.sin(angle + half) * radius,
    )
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

/** Dimensions naturelles d'une image (photo ou canvas de filtre). */
function naturalSize(image: CanvasImageSource): { width: number; height: number } {
  if (image instanceof HTMLImageElement) {
    return { width: image.naturalWidth, height: image.naturalHeight }
  }
  if (image instanceof HTMLCanvasElement) {
    return { width: image.width, height: image.height }
  }
  return { width: 0, height: 0 }
}

/** Recadre le visuel en « cover » sur tout le canvas. */
function drawCover(
  ctx: Ctx,
  image: CanvasImageSource,
  width: number,
  height: number,
) {
  const source = naturalSize(image)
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

/**
 * Pose le visuel sur toute la largeur, collé en bas, et complète le haut avec
 * une couleur unie quand le format est plus haut que l'image. Le bas du visuel
 * (logos, signatures) reste ainsi toujours visible.
 */
function drawBottomAligned(
  ctx: Ctx,
  image: CanvasImageSource,
  width: number,
  height: number,
  fill: string,
) {
  const source = naturalSize(image)
  if (source.width <= 0 || source.height <= 0) return

  ctx.fillStyle = fill
  ctx.fillRect(0, 0, width, height)

  const drawWidth = width
  const drawHeight = source.height * (width / source.width)
  ctx.drawImage(image, 0, height - drawHeight, drawWidth, drawHeight)
}

/** Voile sombre derrière les textes pour garantir leur lisibilité. */
function drawScrim(
  ctx: Ctx,
  width: number,
  height: number,
  strong: boolean,
) {
  ctx.save()
  ctx.fillStyle = strong ? 'rgba(11, 11, 11, 0.14)' : 'rgba(11, 11, 11, 0.08)'
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

/**
 * Coupe un mot plus large que `maxWidth` en tronçons qui tiennent sur une
 * ligne. Un caractère est toujours conservé par tronçon pour éviter toute
 * boucle infinie si même un seul caractère dépasse la largeur.
 */
function breakWord(ctx: Ctx, word: string, maxWidth: number): string[] {
  const chunks: string[] = []
  let current = ''
  for (const char of word) {
    const candidate = current + char
    if (current && ctx.measureText(candidate).width > maxWidth) {
      chunks.push(current)
      current = char
    } else {
      current = candidate
    }
  }
  if (current) chunks.push(current)
  return chunks
}

/**
 * Découpe le texte en lignes : les retours à la ligne saisis sont conservés,
 * puis chaque paragraphe est replié sur la largeur disponible. Les mots plus
 * larges qu'une ligne sont coupés caractère par caractère.
 */
function wrapText(ctx: Ctx, text: string, maxWidth: number): string[] {
  const lines: string[] = []

  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    if (words.length === 0) {
      // Ligne vide volontaire (double retour à la ligne).
      if (lines.length > 0) lines.push('')
      continue
    }

    let current = ''
    for (const word of words) {
      if (current) {
        const candidate = `${current} ${word}`
        if (ctx.measureText(candidate).width <= maxWidth) {
          current = candidate
          continue
        }
        lines.push(current)
        current = ''
      }

      if (ctx.measureText(word).width <= maxWidth) {
        current = word
        continue
      }

      // Mot plus large que la ligne : on le coupe caractère par caractère.
      const chunks = breakWord(ctx, word, maxWidth)
      const last = chunks.pop() ?? ''
      lines.push(...chunks)
      current = last
    }
    if (current) lines.push(current)
  }

  return lines
}

interface FitOptions {
  maxWidth: number
  maxHeight: number
  minSize: number
  maxSize: number
  maxLines: number
  lineHeight: number
  weight: number
  family: string
  tracking?: number
  paddingY?: number
  gap?: number
}

interface FitResult {
  size: number
  lines: string[]
}

function measure(ctx: Ctx, text: string, size: number, options: FitOptions) {
  setFont(ctx, size, options.weight, options.family, options.tracking)
  const lines = wrapText(ctx, text, options.maxWidth)
  const padding = (options.paddingY ?? 0) * 2
  const height =
    lines.length * (size * options.lineHeight + padding) +
    Math.max(0, lines.length - 1) * (options.gap ?? 0)
  const widest = lines.reduce(
    (max, line) => Math.max(max, ctx.measureText(line).width),
    0,
  )
  return { lines, height, widest }
}

/**
 * Finds the largest font size at which the text still fits the given box.
 * Binary search keeps the preview snappy even while typing.
 */
function fitText(ctx: Ctx, text: string, options: FitOptions): FitResult {
  const clean = normalizeText(text)
  if (!clean) return { size: options.minSize, lines: [] }

  // Les retours à la ligne saisis sont toujours respectés : ils augmentent le
  // plafond de lignes au lieu d'être écrasés par la mise en page automatique.
  const explicitLines = clean.split('\n').length
  const maxLines = Math.max(options.maxLines, explicitLines)

  const fits = (size: number) => {
    const result = measure(ctx, clean, size, options)
    return (
      result.lines.length <= maxLines &&
      result.height <= options.maxHeight &&
      result.widest <= options.maxWidth + 0.5
    )
  }

  let low = options.minSize
  let high = options.maxSize
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2)
    if (fits(mid)) low = mid
    else high = mid
  }

  return { size: low, lines: measure(ctx, clean, low, options).lines }
}

function drawSelectionBox(ctx: Ctx, box: Box, label: string) {
  const pad = SELECTION_PAD
  const x = box.x - pad
  const y = box.y - pad
  const width = box.width + pad * 2
  const height = box.height + pad * 2

  ctx.save()

  ctx.setLineDash([10, 7])
  ctx.lineWidth = 5
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)'
  ctx.strokeRect(x, y, width, height)
  ctx.lineWidth = 2
  ctx.strokeStyle = '#FFFFFF'
  ctx.strokeRect(x, y, width, height)
  ctx.setLineDash([])

  const handle = 13
  const half = handle / 2
  const handles: [number, number][] = [
    [x, y],
    [x + width, y],
    [x, y + height],
    [x + width, y + height],
  ]
  ctx.fillStyle = RED
  ctx.strokeStyle = '#FFFFFF'
  ctx.lineWidth = 2
  for (const [handleX, handleY] of handles) {
    ctx.fillRect(handleX - half, handleY - half, handle, handle)
    ctx.strokeRect(handleX - half, handleY - half, handle, handle)
  }

  setFont(ctx, 18, 600, UI_FAMILY)
  const text = label.toUpperCase()
  const labelWidth = ctx.measureText(text).width
  const labelX = Math.max(SAFE_MARGIN, x)
  const labelY = Math.max(SAFE_MARGIN, y - 36)

  ctx.fillStyle = RED
  fillRoundedRect(ctx, labelX, labelY, labelWidth + 20, 26, 3)
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, labelX + 10, labelY + 13)

  ctx.restore()
}

/** Bord gauche d'un bloc de texte selon son alignement dans la zone de contenu. */
function alignedLeft(
  align: TextAlign,
  blockWidth: number,
  offsetX: number,
  width: number,
): number {
  if (align === 'left') return CONTENT_X + offsetX
  if (align === 'right') return width - CONTENT_X + offsetX - blockWidth
  return width / 2 + offsetX - blockWidth / 2
}

export function renderDesign(
  canvas: HTMLCanvasElement,
  design: Design,
  assets: RenderAssets = {},
  options: RenderOptions = {},
): RenderResult {
  const { width, height } = DIMENSIONS[design.format]
  const ratio = Math.max(1, options.pixelRatio ?? 1)
  const { background, logo, logo2 } = assets
  const titleTheme = textBackgroundTheme(design.titleBackground)
  const subtitleTheme = textBackgroundTheme(design.subtitleBackground)
  const noteTheme = textBackgroundTheme(design.noteBackground)

  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)

  const ctx = canvas.getContext('2d') as Ctx | null
  if (!ctx) {
    return {
      titleBox: null,
      subtitleBox: null,
      noteBox: null,
      footerLogoBox: null,
      footerEmailBox: null,
      titleMaxScale: 2,
      subtitleMaxScale: 2,
      noteMaxScale: 2,
      footerLogoMaxScale: 3,
      footerEmailMaxScale: 3,
      titleFontSize: 0,
      subtitleFontSize: 0,
      noteFontSize: 0,
    }
  }

  ctx.save()
  // Le rendu est dessiné en coordonnées logiques puis agrandi : en HD, textes
  // et fond sont réellement rendus à la résolution supérieure.
  if (ratio !== 1) ctx.scale(ratio, ratio)
  ctx.clearRect(0, 0, width, height)

  // Visuel de fond choisi dans le menu, ou fond de secours. Le filtre est
  // appliqué à l'image seule, avant le voile et les textes ; l'intensité est
  // un simple mélange avec l'image d'origine.
  const drawBackground = (image: CanvasImageSource) => {
    if (options.backgroundAlign === 'bottom') {
      drawBottomAligned(
        ctx,
        image,
        width,
        height,
        options.backgroundFill ?? LIGHT,
      )
    } else {
      drawCover(ctx, image, width, height)
    }
  }

  if (background && background.complete && background.naturalWidth > 0) {
    drawBackground(background)

    const filterIntensity = clamp(design.filterIntensity, 0, 1)
    if (design.backgroundFilter !== 'none' && filterIntensity > 0.001) {
      // Résolution utile du filtre : on ne calcule pas plus de pixels que ce
      // que la sortie (aperçu ou export) peut afficher, tout en conservant le
      // ratio de l'image source pour ne pas fausser le recadrage.
      const targetWidth = width * ratio
      const targetHeight = height * ratio
      const sourceRatio = background.naturalWidth / background.naturalHeight
      const neededWidth =
        options.backgroundAlign === 'bottom'
          ? targetWidth
          : Math.max(targetWidth, targetHeight * sourceRatio)
      const filterMaxWidth = Math.min(background.naturalWidth, neededWidth)
      const filtered = getFilteredImage(
        background,
        design.backgroundFilter,
        {
          accent: design.posterAccent,
          levels: design.posterLevels,
          density: design.posterDensity,
        },
        design.filterEffect,
        filterMaxWidth,
      )
      if (filtered) {
        ctx.save()
        ctx.globalAlpha = filterIntensity
        drawBackground(filtered)
        ctx.restore()
      }
    }
  } else {
    drawSunburst(ctx, width / 2, height * 0.5, Math.hypot(width, height))
  }

  const hasSubtitle = normalizeText(design.subtitle).length > 0
  const hasNote = normalizeText(design.note).length > 0

  // Sur un fond uni, l'aplat de texte suffit à la lisibilité : on évite le
  // voile sombre qui ternirait la couleur. Il reste posé si un texte est nu.
  const plain = options.plainBackground ?? false
  if (
    !plain ||
    !design.highlightTitle ||
    (hasSubtitle && !design.highlightSubtitle) ||
    (hasNote && !design.highlightNote)
  ) {
    drawScrim(ctx, width, height, !design.highlightTitle)
  }

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const contentTop = CONTENT_TOP
  const contentBottom = height - LOGO_AREA_HEIGHT
  const availableHeight = contentBottom - contentTop
  const availableWidth = width - CONTENT_X * 2

  let subtitleSize = 0
  let subtitleLines: string[] = []
  let subBaseTextWidth = 0
  let subBaseTextHeight = 0
  let subBaseWidth = 0
  let subBaseHeight = 0
  let subPadXBase = 0
  let subPadYBase = 0

  if (hasSubtitle) {
    const subtitleText = normalizeText(
      smartApostrophes(textInCase(design.subtitle, design.uppercaseSubtitle)),
    )
    const subMaxWidth =
      availableWidth - (design.highlightSubtitle ? SUB_PAD_X * 2 : 20)
    // Comme le titre, le sous-titre peut passer sur plusieurs lignes. L'angle
    // reste appliqué au bloc entier, jamais à la première ligne seule.
    const subtitleOptions: FitOptions = {
      maxWidth: subMaxWidth,
      maxHeight: availableHeight * 0.6,
      minSize: 22,
      maxSize: 72,
      maxLines: SUBTITLE_MAX_LINES[design.format],
      lineHeight: SUB_LINE_HEIGHT,
      weight: 400,
      family: SUBTITLE_FAMILY,
      tracking: 0.06,
    }

    const subtitle = fitText(ctx, subtitleText, subtitleOptions)

    // La taille choisie recompose le texte : une police plus petite fait tenir
    // davantage de mots par ligne, donc réduit le nombre de lignes.
    const fontScale = clamp(design.subtitleTransform.fontScale, 0.4, 1)
    subtitleSize = Math.max(10, subtitle.size * fontScale)
    subPadXBase = SUB_PAD_X * fontScale
    subPadYBase = SUB_PAD_Y * fontScale

    setFont(ctx, subtitleSize, 400, SUBTITLE_FAMILY, 0.06)
    subtitleLines = wrapText(ctx, subtitleText, subMaxWidth)

    subBaseTextWidth = subtitleLines.reduce(
      (max, line) => Math.max(max, ctx.measureText(line).width),
      0,
    )
    subBaseTextHeight = subtitleLines.length * subtitleSize * SUB_LINE_HEIGHT
    if (design.highlightSubtitle) {
      subBaseWidth = subBaseTextWidth + subPadXBase * 2
      subBaseHeight = subBaseTextHeight + subPadYBase * 2
    } else {
      subBaseWidth = subBaseTextWidth
      subBaseHeight = subBaseTextHeight
    }
  }

  // Encombrement du sous-titre une fois incliné, pour réserver la bonne place
  // et empêcher qu'il dépasse du cadre.
  const subtitleAngleRad = (design.subtitleAngle * Math.PI) / 180
  const subtitleCos = Math.abs(Math.cos(subtitleAngleRad))
  const subtitleSin = Math.abs(Math.sin(subtitleAngleRad))
  const subBaseBoxWidth =
    subBaseWidth * subtitleCos + subBaseHeight * subtitleSin
  const subBaseBoxHeight =
    subBaseWidth * subtitleSin + subBaseHeight * subtitleCos

  // Note : texte secondaire, plus petit, sous le sous-titre.
  let noteSize = 0
  let noteLines: string[] = []
  let noteBaseWidth = 0
  let noteBaseHeight = 0
  let noteBaseTextHeight = 0
  let notePadXBase = 0
  let notePadYBase = 0

  if (hasNote) {
    const noteText = normalizeText(
      smartApostrophes(textInCase(design.note, design.uppercaseNote)),
    )
    const noteMaxWidth =
      availableWidth - (design.highlightNote ? NOTE_PAD_X * 2 : 20)
    const note = fitText(ctx, noteText, {
      maxWidth: noteMaxWidth,
      maxHeight: availableHeight * 0.3,
      minSize: 14,
      maxSize: 40,
      maxLines: NOTE_MAX_LINES[design.format],
      lineHeight: SUB_LINE_HEIGHT,
      weight: 500,
      family: UI_FAMILY,
      tracking: 0.04,
    })

    const fontScale = clamp(design.noteTransform.fontScale, 0.4, 1)
    noteSize = Math.max(8, note.size * fontScale)
    notePadXBase = NOTE_PAD_X * fontScale
    notePadYBase = NOTE_PAD_Y * fontScale
    setFont(ctx, noteSize, 500, UI_FAMILY, 0.04)
    noteLines = wrapText(ctx, noteText, noteMaxWidth)
    const noteTextWidth = noteLines.reduce(
      (max, line) => Math.max(max, ctx.measureText(line).width),
      0,
    )
    noteBaseTextHeight = noteLines.length * noteSize * SUB_LINE_HEIGHT
    if (design.highlightNote) {
      noteBaseWidth = noteTextWidth + notePadXBase * 2
      noteBaseHeight = noteBaseTextHeight + notePadYBase * 2
    } else {
      noteBaseWidth = noteTextWidth
      noteBaseHeight = noteBaseTextHeight
    }
  }

  const noteGap = hasNote ? (hasSubtitle ? NOTE_GAP : SUB_GAP) : 0
  const reservedForSubtitle = hasSubtitle ? SUB_GAP + subBaseBoxHeight : 0
  const reservedForNote = hasNote ? noteGap + noteBaseHeight : 0
  const titleAreaHeight =
    availableHeight - reservedForSubtitle - reservedForNote

  const titleBoxed = design.highlightTitle
  const titlePadX = titleBoxed ? TITLE_PAD_X : 0
  const titlePadY = titleBoxed ? TITLE_PAD_Y : 0
  const titleGap = titleBoxed ? TITLE_LINE_GAP : 0
  const titleInnerMaxWidth = availableWidth * 0.94 - titlePadX * 2
  const titleText = normalizeText(
    smartApostrophes(textInCase(design.title, design.uppercaseTitle)),
  )

  // Taille de police de référence : la plus grande qui tient dans la zone.
  const titleFit = fitText(ctx, titleText, {
    maxWidth: titleInnerMaxWidth,
    maxHeight: Math.max(120, titleAreaHeight),
    minSize: 48,
    maxSize: 320,
    maxLines: TITLE_MAX_LINES[design.format],
    lineHeight: TITLE_LINE_HEIGHT,
    weight: 400,
    family: TITLE_FAMILY,
    paddingY: titlePadY,
    gap: titleGap,
  })

  // Le réglage de taille multiplie la police puis recompose le texte : réduire
  // la police permet de mettre plus de mots par ligne et donc d'en supprimer.
  const titleFontScale = clamp(design.titleTransform.fontScale, 0.4, 1)
  const titleBaseSize = Math.max(14, titleFit.size * titleFontScale)
  const titlePadXScaled = titlePadX * titleFontScale
  const titlePadYScaled = titlePadY * titleFontScale
  const titleGapScaled = titleGap * titleFontScale

  setFont(ctx, titleBaseSize, 400, TITLE_FAMILY)
  const titleLines = wrapText(ctx, titleText, titleInnerMaxWidth)
  const hasTitle = titleLines.length > 0

  // Même police et même taille pour toutes les lignes.
  const titleBaseLineWidths = titleLines.map((line) => {
    setFont(ctx, titleBaseSize, 400, TITLE_FAMILY)
    return ctx.measureText(line).width
  })
  const titleBaseLineBoxHeight =
    titleBaseSize * TITLE_LINE_HEIGHT + titlePadYScaled * 2
  const titleRotationAngles = titleLines.map((_, index) =>
    titleBoxed && index === 0
      ? (design.titleAngle * Math.PI) / 180
      : 0,
  )
  const titleBaseLineAabbs = titleLines.map((_, index) => {
    const width = (titleBaseLineWidths[index] ?? 0) + titlePadXScaled * 2
    const height = titleBaseLineBoxHeight
    const angle = titleRotationAngles[index] ?? 0
    const cos = Math.abs(Math.cos(angle))
    const sin = Math.abs(Math.sin(angle))
    return {
      width: width * cos + height * sin,
      height: width * sin + height * cos,
    }
  })
  const titleBaseGroupWidth = hasTitle
    ? Math.max(...titleBaseLineAabbs.map((aabb) => aabb.width))
    : 0
  const titleBaseLineStep = titleBaseLineBoxHeight + titleGapScaled
  const titleBaseGroupTop = hasTitle
    ? Math.min(
        ...titleBaseLineAabbs.map(
          (aabb, index) => index * titleBaseLineStep - aabb.height / 2,
        ),
      )
    : 0
  const titleBaseGroupBottom = hasTitle
    ? Math.max(
        ...titleBaseLineAabbs.map(
          (aabb, index) => index * titleBaseLineStep + aabb.height / 2,
        ),
      )
    : 0
  const titleBaseGroupHeight = titleBaseGroupBottom - titleBaseGroupTop

  const titleSubtitleGap = hasTitle && hasSubtitle ? SUB_GAP : 0

  const groupHeight =
    titleBaseGroupHeight +
    (hasSubtitle ? titleSubtitleGap + subBaseBoxHeight : 0) +
    (hasNote ? noteGap + noteBaseHeight : 0)
  const groupTop = contentTop + Math.max(0, (availableHeight - groupHeight) / 2)
  const titleBaseCenterY = groupTop + titleBaseGroupHeight / 2
  const subtitleBaseCenterY =
    groupTop + titleBaseGroupHeight + titleSubtitleGap + subBaseBoxHeight / 2
  const noteBaseCenterY =
    groupTop +
    titleBaseGroupHeight +
    (hasSubtitle ? titleSubtitleGap + subBaseBoxHeight : 0) +
    noteGap +
    noteBaseHeight / 2

  const safeWidth = availableWidth
  const titleMaxScale = hasTitle
    ? Math.min(
        2,
        safeWidth / Math.max(1, titleBaseGroupWidth),
        titleAreaHeight / Math.max(1, titleBaseGroupHeight),
      )
    : 2

  let subtitleMaxScale = 2
  if (hasSubtitle) {
    const subtitleAreaHeight =
      availableHeight - titleBaseGroupHeight - titleSubtitleGap
    subtitleMaxScale = Math.min(
      2,
      safeWidth / Math.max(1, subBaseBoxWidth),
      subtitleAreaHeight / Math.max(1, subBaseBoxHeight),
    )
  }

  let noteMaxScale = 2
  if (hasNote) {
    const noteAreaHeight =
      availableHeight -
      titleBaseGroupHeight -
      (hasSubtitle ? titleSubtitleGap + subBaseHeight : 0) -
      noteGap
    noteMaxScale = Math.min(
      2,
      safeWidth / Math.max(1, noteBaseWidth),
      noteAreaHeight / Math.max(1, noteBaseHeight),
    )
  }

  // Titre : un rectangle noir par ligne, légèrement incliné et chevauchant.
  const titleScale = clamp(
    design.titleTransform.scale,
    0.4,
    titleMaxScale,
  )
  const titleCenterY = titleBaseCenterY + design.titleTransform.y
  const titleLineBoxHeight = titleBaseLineBoxHeight * titleScale
  const titleLineStep = titleBaseLineStep * titleScale
  const titleGroupHeight = titleBaseGroupHeight * titleScale
  const titleGroupTop = titleCenterY - titleGroupHeight / 2
  const titleTextSize = titleBaseSize * titleScale
  const titleLineBoxWidths = titleBaseLineWidths.map(
    (lineWidth) => (lineWidth + titlePadXScaled * 2) * titleScale,
  )
  const titleGroupWidth = titleBaseGroupWidth * titleScale
  const titleGroupLeft = alignedLeft(
    design.alignTitle,
    titleGroupWidth,
    design.titleTransform.x,
    width,
  )
  const titleCenterX = titleGroupLeft + titleGroupWidth / 2
  const titleFirstLineCenterY = titleGroupTop - titleBaseGroupTop * titleScale
  const titleLineBoxes: Box[] = titleLines.map((_, index) => {
    const lineAabbWidth = (titleBaseLineAabbs[index]?.width ?? 0) * titleScale
    const lineCenterX =
      design.alignTitle === 'left'
        ? titleGroupLeft + lineAabbWidth / 2
        : design.alignTitle === 'right'
          ? titleGroupLeft + titleGroupWidth - lineAabbWidth / 2
          : titleCenterX
    return {
      x: lineCenterX - titleLineBoxWidths[index] / 2,
      y: titleFirstLineCenterY + index * titleLineStep - titleLineBoxHeight / 2,
      width: titleLineBoxWidths[index],
      height: titleLineBoxHeight,
    }
  })

  const titleBox: Box | null = hasTitle
    ? {
        x: titleGroupLeft,
        y: titleGroupTop,
        width: titleGroupWidth,
        height: titleGroupHeight,
      }
    : null

  // Titre : les aplats de toutes les lignes sont posés d'abord, puis les
  // textes. Ainsi le texte d'une ligne n'est jamais masqué par l'aplat de la
  // ligne suivante, malgré leur chevauchement.
  if (design.highlightTitle) {
    titleLines.forEach((_, index) => {
      const box = titleLineBoxes[index]
      const angle = titleRotationAngles[index] ?? 0

      ctx.save()
      ctx.translate(box.x + box.width / 2, box.y + box.height / 2)
      ctx.rotate(angle)
      ctx.fillStyle = titleTheme.fill
      ctx.fillRect(-box.width / 2, -box.height / 2, box.width, box.height)
      ctx.restore()
    })
  }

  titleLines.forEach((line, index) => {
    const box = titleLineBoxes[index]
    const angle = titleRotationAngles[index] ?? 0

    ctx.save()
    ctx.translate(box.x + box.width / 2, box.y + box.height / 2)
    ctx.rotate(angle)
    ctx.textAlign = 'center'

    if (design.highlightTitle) {
      ctx.fillStyle = titleTheme.text
    } else {
      if (design.shadowTitle) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'
        ctx.shadowBlur = 18
        ctx.shadowOffsetY = 4
      }
      ctx.fillStyle = titleTheme.fill
    }

    setFont(ctx, titleTextSize, 400, TITLE_FAMILY)
    ctx.textBaseline = 'alphabetic'
    ctx.fillText(line, 0, inkCenterOffset(ctx, [line]))
    ctx.restore()
  })

  // Sous-titre : aplat optionnel, ou texte seul avec une ombre douce.
  // Le bloc entier (aplat + texte) peut être incliné autour de son centre.
  let subtitleBox: Box | null = null
  let subtitleFontSize = 0

  ctx.save()
  if (hasSubtitle) {
    const subScale = clamp(
      design.subtitleTransform.scale,
      0.4,
      subtitleMaxScale,
    )
    subtitleFontSize = subtitleSize * subScale
    const subWidth = subBaseWidth * subScale
    const subHeight = subBaseHeight * subScale
    const subCenterY = subtitleBaseCenterY + design.subtitleTransform.y
    const subTextHeight = subBaseTextHeight * subScale
    const subLineHeight = subtitleSize * SUB_LINE_HEIGHT * subScale
    const subPadX = design.highlightSubtitle ? subPadXBase * subScale : 0
    const subAngle = (design.subtitleAngle * Math.PI) / 180
    const subBoxWidth =
      subWidth * Math.abs(Math.cos(subAngle)) +
      subHeight * Math.abs(Math.sin(subAngle))
    const subBoxHeight =
      subWidth * Math.abs(Math.sin(subAngle)) +
      subHeight * Math.abs(Math.cos(subAngle))
    // L'alignement se fait sur la boîte inclinée pour que les bords restent
    // dans les marges, quel que soit l'angle.
    const subLeft = alignedLeft(
      design.alignSubtitle,
      subBoxWidth,
      design.subtitleTransform.x,
      width,
    )
    const subCenterX = subLeft + subBoxWidth / 2

    // Coordonnées relatives au centre du bloc, dans le repère incliné.
    const subTextX =
      design.alignSubtitle === 'left'
        ? -subWidth / 2 + subPadX
        : design.alignSubtitle === 'right'
          ? subWidth / 2 - subPadX
          : 0

    ctx.translate(subCenterX, subCenterY)
    ctx.rotate(subAngle)
    ctx.textAlign = design.alignSubtitle
    setFont(ctx, subtitleSize * subScale, 400, SUBTITLE_FAMILY, 0.06)
    ctx.textBaseline = 'alphabetic'
    const textTop = -subTextHeight / 2
    const inkOffset = inkCenterOffset(ctx, subtitleLines)

    if (design.highlightSubtitle) {
      ctx.fillStyle = subtitleTheme.fill
      ctx.fillRect(-subWidth / 2, -subHeight / 2, subWidth, subHeight)
      ctx.fillStyle = subtitleTheme.text
    } else {
      // Pas d'aplat quand le surlignage du sous-titre est désactivé.
      if (design.shadowSubtitle) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'
        ctx.shadowBlur = 18
        ctx.shadowOffsetY = 4
      }
      ctx.fillStyle = subtitleTheme.fill
    }

    subtitleLines.forEach((line, index) => {
      ctx.fillText(
        line,
        subTextX,
        textTop + subLineHeight * (index + 0.5) + inkOffset,
      )
    })

    // Boîte englobante alignée sur les axes : guides et déplacement restent
    // cohérents malgré l'inclinaison.
    subtitleBox = {
      x: subCenterX - subBoxWidth / 2,
      y: subCenterY - subBoxHeight / 2,
      width: subBoxWidth,
      height: subBoxHeight,
    }
  }
  ctx.restore()

  // Note : petit texte sous le sous-titre, avec les mêmes réglages que lui.
  let noteBox: Box | null = null
  let noteFontSize = 0
  if (hasNote) {
    ctx.save()
    const noteScale = clamp(design.noteTransform.scale, 0.4, noteMaxScale)
    noteFontSize = noteSize * noteScale
    const noteWidth = noteBaseWidth * noteScale
    const noteHeight = noteBaseHeight * noteScale
    const noteCenterY = noteBaseCenterY + design.noteTransform.y
    const noteLeft = alignedLeft(
      design.alignNote,
      noteWidth,
      design.noteTransform.x,
      width,
    )
    const noteCenterX = noteLeft + noteWidth / 2
    const noteTop = noteCenterY - noteHeight / 2
    const noteTextHeight = noteBaseTextHeight * noteScale
    const noteLineHeight = noteSize * SUB_LINE_HEIGHT * noteScale
    const notePadX = design.highlightNote ? notePadXBase * noteScale : 0
    const noteTextX =
      design.alignNote === 'left'
        ? noteLeft + notePadX
        : design.alignNote === 'right'
          ? noteLeft + noteWidth - notePadX
          : noteCenterX
    ctx.textAlign = design.alignNote
    setFont(ctx, noteSize * noteScale, 500, UI_FAMILY, 0.04)
    ctx.textBaseline = 'alphabetic'
    const noteInkOffset = inkCenterOffset(ctx, noteLines)

    if (design.highlightNote) {
      ctx.fillStyle = noteTheme.fill
      fillRoundedRect(ctx, noteLeft, noteTop, noteWidth, noteHeight, 6)
      ctx.fillStyle = noteTheme.text
      const noteTextTop = noteTop + (noteHeight - noteTextHeight) / 2
      noteLines.forEach((line, index) => {
        ctx.fillText(
          line,
          noteTextX,
          noteTextTop + noteLineHeight * (index + 0.5) + noteInkOffset,
        )
      })
    } else {
      if (design.shadowNote) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'
        ctx.shadowBlur = 14
        ctx.shadowOffsetY = 3
      }
      ctx.fillStyle = noteTheme.fill
      noteLines.forEach((line, index) => {
        ctx.fillText(
          line,
          noteTextX,
          noteTop + noteLineHeight * (index + 0.5) + noteInkOffset,
        )
      })
    }

    noteBox = {
      x: noteLeft,
      y: noteTop,
      width: noteWidth,
      height: noteHeight,
    }
    ctx.restore()
  }

  // Signature en bas du visuel : logo de la section + email, ou
  // emblème blanc + nom « Cartographe encarté ». Le visuel Roussel 2027
  // intègre déjà sa signature : on ne superpose alors rien. Le logo et
  // l'email se déplacent, se redimensionnent et se masquent séparément.
  const rousselMode = design.identity === 'roussel'
  let footerLogoBox: Box | null = null
  let footerEmailBox: Box | null = null
  let footerLogoMaxScale = 3
  let footerEmailMaxScale = 3

  if (!rousselMode) {
    const cartographeMode = design.identity === 'cartographe'
    const footerY = height - 46
    const footerText = cartographeMode ? CARTOGRAPHE_CAPTION : EMAIL
    const logoRatio =
      logo && logo.naturalWidth > 0
        ? logo.naturalHeight / logo.naturalWidth
        : LOGO_RATIO_FALLBACK
    // En mode cartographe, l'emblème garde la même hauteur que le logo PCF.
    const mark = cartographeMode ? logo2 : logo
    const markRatio =
      mark && mark.naturalWidth > 0
        ? mark.naturalHeight / mark.naturalWidth
        : logoRatio
    const markBaseHeight = cartographeMode
      ? LOGO_WIDTH * logoRatio
      : LOGO_WIDTH * markRatio
    const markBaseWidth =
      markRatio > 0 ? markBaseHeight / markRatio : LOGO_WIDTH
    // L'emblème cartographe est posé un peu plus bas, plus près du nom.
    const markOffset = cartographeMode ? 12 : 0
    const markBaseTop =
      footerY - FOOTER_SIZE / 2 - 26 - markBaseHeight + markOffset

    const logoScale = clamp(design.footerLogoTransform.scale, 0.4, 4)
    const emailScale = clamp(design.footerEmailTransform.scale, 0.4, 4)
    const logoOpacity = clamp(design.footerLogoOpacity, 0, 1)
    const emailOpacity = clamp(design.footerEmailOpacity, 0, 1)

    const markWidth = markBaseWidth * logoScale
    const markHeight = markBaseHeight * logoScale
    const markCenterX = width / 2 + design.footerLogoTransform.x
    const markCenterY =
      markBaseTop + markBaseHeight / 2 + design.footerLogoTransform.y
    const markLeft = markCenterX - markWidth / 2
    const markTop = markCenterY - markHeight / 2

    const emailSize = FOOTER_SIZE * emailScale
    const emailX = width / 2 + design.footerEmailTransform.x
    const emailY = footerY + design.footerEmailTransform.y

    setFont(ctx, emailSize, 500, UI_FAMILY, 0.01)
    const emailWidth = ctx.measureText(footerText).width

    const showLogo = design.showFooterLogo && !!mark
    const showEmail = design.showFooterEmail

    // Le dégradé du bas garde sa place d'origine : déplacer la signature ne
    // doit pas assombrir toute l'image.
    if (showLogo || showEmail) {
      const baseMarkTop = mark
        ? markBaseTop
        : footerY - FOOTER_SIZE / 2 - 16
      const fadeTop = Math.max(0, baseMarkTop - 80)

      const bottomFade = ctx.createLinearGradient(0, fadeTop, 0, height)
      bottomFade.addColorStop(0, 'rgba(11, 11, 11, 0)')
      bottomFade.addColorStop(1, 'rgba(11, 11, 11, 0.55)')
      ctx.fillStyle = bottomFade
      ctx.fillRect(0, fadeTop, width, height - fadeTop)
    }

    if (showLogo && mark && mark.complete && mark.naturalWidth > 0) {
      ctx.save()
      ctx.globalAlpha = logoOpacity
      ctx.shadowColor = 'rgba(0, 0, 0, 0.6)'
      ctx.shadowBlur = 18
      ctx.shadowOffsetY = 4
      ctx.drawImage(mark, markLeft, markTop, markWidth, markHeight)
      ctx.restore()

      footerLogoBox = {
        x: markLeft,
        y: markTop,
        width: markWidth,
        height: markHeight,
      }
      footerLogoMaxScale = Math.max(
        0.4,
        Math.min(4, (width - SAFE_MARGIN * 2) / Math.max(1, markBaseWidth)),
      )
    }

    if (showEmail) {
      setFont(ctx, emailSize, 500, UI_FAMILY, 0.01)
      ctx.save()
      ctx.globalAlpha = emailOpacity
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'
      ctx.shadowBlur = 10
      ctx.fillStyle = LIGHT
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(footerText, emailX, emailY)
      ctx.restore()

      footerEmailBox = {
        x: emailX - emailWidth / 2,
        y: emailY - emailSize / 2,
        width: emailWidth,
        height: emailSize,
      }
      footerEmailMaxScale = Math.max(
        0.4,
        Math.min(
          4,
          (width - SAFE_MARGIN * 2) / Math.max(1, emailWidth / emailScale),
        ),
      )
    }
  }

  // Repères d'édition (jamais exportés).
  if (options.showGuides && options.selected) {
    const boxes: Record<SelectableKey, Box | null> = {
      title: titleBox,
      subtitle: subtitleBox,
      note: noteBox,
      footerLogo: footerLogoBox,
      footerEmail: footerEmailBox,
    }
    const labels: Record<SelectableKey, string> = {
      title: 'Titre',
      subtitle: 'Sous-titre',
      note: 'Note',
      footerLogo: 'Logo',
      footerEmail: 'Email',
    }
    const box = boxes[options.selected]
    if (box) {
      drawSelectionBox(ctx, box, labels[options.selected])
    }
  }

  ctx.restore()

  return {
    titleBox,
    subtitleBox,
    noteBox,
    footerLogoBox,
    footerEmailBox,
    titleMaxScale,
    subtitleMaxScale,
    noteMaxScale,
    footerLogoMaxScale,
    footerEmailMaxScale,
    titleFontSize: hasTitle ? titleTextSize : 0,
    subtitleFontSize,
    noteFontSize,
  }
}
