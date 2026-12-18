<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  BACKGROUNDS,
  DEFAULT_BACKGROUND,
  ROUSSEL_BACKGROUND,
  ROUSSEL_BACKGROUND_FILL,
  getBackground,
} from './backgrounds'
import {
  DEFAULT_FILTER_EFFECT,
  FILTER_EFFECTS,
  FILTER_OPTIONS,
  POSTER_ACCENTS,
  renderFilteredImage,
  type FilterId,
  type PosterAccent,
} from './filters'
import {
  DEFAULT_SUBTITLE_ANGLE,
  DEFAULT_TITLE_ANGLE,
  DIMENSIONS,
  SAFE_MARGIN,
  SELECTION_PAD,
  TEXT_BACKGROUND_OPTIONS,
  renderDesign,
  type Box,
  type Design,
  type FooterTransform,
  type Format,
  type Identity,
  type RenderResult,
  type TextAlign,
  type TextBackgroundValue,
  type TextTransform,
} from './render'
const title = ref('Liberté de circulation')
const subtitle = ref("et d'installation")
const note = ref('')
const format = ref<Format>('1:1')
const identity = ref<Identity>('pcf')
const highlightTitle = ref(true)
const highlightSubtitle = ref(true)
const highlightNote = ref(false)
const uppercaseTitle = ref(true)
const uppercaseSubtitle = ref(true)
const uppercaseNote = ref(false)
const shadowTitle = ref(true)
const shadowSubtitle = ref(true)
const shadowNote = ref(true)
const alignTitle = ref<TextAlign>('center')
const alignSubtitle = ref<TextAlign>('center')
const alignNote = ref<TextAlign>('center')
const titleAngle = ref(DEFAULT_TITLE_ANGLE)
const subtitleAngle = ref(DEFAULT_SUBTITLE_ANGLE)
const titleBackground = ref<TextBackgroundValue>('navy')
const subtitleBackground = ref<TextBackgroundValue>('orange')
const noteBackground = ref<TextBackgroundValue>('cream')
const backgroundId = ref(DEFAULT_BACKGROUND)
const showAiBackgrounds = ref(false)
const backgroundFilter = ref<FilterId>('none')
const filterIntensity = ref(0.85)
const filterEffect = ref(DEFAULT_FILTER_EFFECT)
const posterAccent = ref<PosterAccent>('red')
const posterLevels = ref(5)
const posterDensity = ref(0.6)
const filterPreviews = ref<Partial<Record<FilterId, string>>>({})
const backgroundImage = ref<HTMLImageElement | null>(null)
const logoImage = ref<HTMLImageElement | null>(null)
const logo2Image = ref<HTMLImageElement | null>(null)

interface CustomBackground {
  label: string
  src: string
  image: HTMLImageElement
}

const customBackground = ref<CustomBackground | null>(null)
const backgroundFileInput = ref<HTMLInputElement | null>(null)

const titleTransform = reactive({ x: 0, y: 0, scale: 1, fontScale: 1 })
const subtitleTransform = reactive({ x: 0, y: 0, scale: 1, fontScale: 1 })
const noteTransform = reactive({ x: 0, y: 0, scale: 1, fontScale: 1 })

// Signature du bas : logo et email, masquables et repositionnables.
const showFooterLogo = ref(true)
const showFooterEmail = ref(true)
const footerLogoTransform = reactive<FooterTransform>({ x: 0, y: 0, scale: 1 })
const footerEmailTransform = reactive<FooterTransform>({ x: 0, y: 0, scale: 1 })
const footerLogoOpacity = ref(100)
const footerEmailOpacity = ref(100)

type TextKey = 'title' | 'subtitle' | 'note'
type FooterKey = 'footerLogo' | 'footerEmail'
type ElementKey = TextKey | FooterKey

const transforms: Record<TextKey, TextTransform> = {
  title: titleTransform,
  subtitle: subtitleTransform,
  note: noteTransform,
}

const footerTransforms: Record<FooterKey, FooterTransform> = {
  footerLogo: footerLogoTransform,
  footerEmail: footerEmailTransform,
}

function transformOf(key: ElementKey) {
  return key === 'footerLogo' || key === 'footerEmail'
    ? footerTransforms[key]
    : transforms[key]
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
const layout = ref<RenderResult>({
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
})
const selected = ref<ElementKey | null>(null)

// Protection par mot de passe volontairement simple : le mot de passe est
// présent en clair dans le code. À changer ici.
const SITE_PASSWORD = 'pancarte'
const UNLOCK_KEY = 'pancarte:unlocked'

const unlocked = ref(sessionStorage.getItem(UNLOCK_KEY) === '1')
const password = ref('')
const passwordError = ref(false)

function unlock() {
  if (password.value === SITE_PASSWORD) {
    unlocked.value = true
    passwordError.value = false
    password.value = ''
    sessionStorage.setItem(UNLOCK_KEY, '1')
  } else {
    passwordError.value = true
  }
}

interface DragState {
  pointerId: number
  key: ElementKey
  mode: 'move' | 'resize'
  startX: number
  startY: number
  originX: number
  originY: number
  originScale: number
  boxCenterX: number
  boxCenterY: number
  boxWidth: number
  boxHeight: number
  align: TextAlign
  /** Signe du coin saisi : -1 à gauche/en haut, 1 à droite/en bas. */
  sx: number
  sy: number
  /** Projection du pointeur sur la diagonale au début du redimensionnement. */
  startProjection: number
}

/** Rayon de détection des poignées, en pixels du canvas. */
const HANDLE_HIT_RADIUS = 28

const dragging = ref<DragState | null>(null)
/** Vrai quand le pointeur survole une poignée du cadre sélectionné. */
const hoveringHandle = ref(false)

const formats: { value: Format; label: string; ratio: string }[] = [
  { value: '1:1', label: 'Carré', ratio: '1:1' },
  { value: '4:5', label: 'Post', ratio: '4:5' },
  { value: '9:16', label: 'Story', ratio: '9:16' },
]

type ExportFormat = 'png' | 'jpeg' | 'webp'

const exportFormat = ref<ExportFormat>('png')
/** Qualité d'encodage des formats compressés (0,4 à 0,95). */
const exportQuality = ref(0.85)
/** Export en haute définition : rendu doublé (2160 px de large). */
const exportHd = ref(false)
const exportRatio = computed(() => (exportHd.value ? 2 : 1))

const exportFormats: {
  value: ExportFormat
  label: string
  hint: string
  mime: string
}[] = [
  { value: 'png', label: 'PNG', hint: 'sans perte', mime: 'image/png' },
  { value: 'jpeg', label: 'JPEG', hint: 'léger', mime: 'image/jpeg' },
  { value: 'webp', label: 'WebP', hint: 'très léger', mime: 'image/webp' },
]

const exportFormatLabel = computed(
  () =>
    exportFormats.find((item) => item.value === exportFormat.value)?.label ??
    'PNG',
)
const exportIsLossy = computed(() => exportFormat.value !== 'png')

const alignOptions: { value: TextAlign; label: string }[] = [
  { value: 'left', label: 'Gauche' },
  { value: 'center', label: 'Centre' },
  { value: 'right', label: 'Droite' },
]

const alignBarWidths = [14, 10, 14, 10]

/** Barres de l'icône d'alignement, dessinées dans un viewBox 16 × 14. */
function alignIconBars(align: TextAlign) {
  return alignBarWidths.map((barWidth, index) => ({
    width: barWidth,
    x:
      align === 'left'
        ? 1
        : align === 'right'
          ? 15 - barWidth
          : (16 - barWidth) / 2,
    y: index * 4,
  }))
}

const dimensions = computed(() => DIMENSIONS[format.value])
const visibleBackgrounds = computed(() =>
  BACKGROUNDS.filter(
    (background) => showAiBackgrounds.value || !background.ai,
  ),
)
const aiBackgroundsCount = computed(
  () => BACKGROUNDS.filter((background) => background.ai).length,
)
const exportSize = computed(
  () =>
    `${dimensions.value.width * exportRatio.value} × ${dimensions.value.height * exportRatio.value} px`,
)
const backgroundLabel = computed(() =>
  backgroundId.value === 'custom'
    ? 'Personnalisé'
    : getBackground(backgroundId.value).label,
)
const plainBackground = computed(
  () =>
    backgroundId.value !== 'custom' &&
    getBackground(backgroundId.value).plain,
)
const filterLabel = computed(
  () =>
    FILTER_OPTIONS.find((option) => option.value === backgroundFilter.value)
      ?.label ?? 'Aucun',
)
const rousselBackground = computed(
  () => backgroundId.value === ROUSSEL_BACKGROUND,
)
const identityLabel = computed(() => {
  if (identity.value === 'cartographe') return 'Carto'
  if (identity.value === 'roussel') return 'Aucune'
  return 'PCF'
})

const design = computed<Design>(() => ({
  title: title.value,
  subtitle: subtitle.value,
  note: note.value,
  format: format.value,
  identity: identity.value,
  highlightTitle: highlightTitle.value,
  highlightSubtitle: highlightSubtitle.value,
  highlightNote: highlightNote.value,
  uppercaseTitle: uppercaseTitle.value,
  uppercaseSubtitle: uppercaseSubtitle.value,
  uppercaseNote: uppercaseNote.value,
  shadowTitle: shadowTitle.value,
  shadowSubtitle: shadowSubtitle.value,
  shadowNote: shadowNote.value,
  alignTitle: alignTitle.value,
  alignSubtitle: alignSubtitle.value,
  alignNote: alignNote.value,
  titleAngle: titleAngle.value,
  subtitleAngle: subtitleAngle.value,
  titleBackground: titleBackground.value,
  subtitleBackground: subtitleBackground.value,
  noteBackground: noteBackground.value,
  titleTransform: { ...titleTransform },
  subtitleTransform: { ...subtitleTransform },
  noteTransform: { ...noteTransform },
  backgroundFilter: backgroundFilter.value,
  filterIntensity: filterIntensity.value,
  filterEffect: filterEffect.value,
  posterAccent: posterAccent.value,
  posterLevels: posterLevels.value,
  posterDensity: posterDensity.value,
  showFooterLogo: showFooterLogo.value,
  showFooterEmail: showFooterEmail.value,
  footerLogoTransform: { ...footerLogoTransform },
  footerEmailTransform: { ...footerEmailTransform },
  footerLogoOpacity: footerLogoOpacity.value / 100,
  footerEmailOpacity: footerEmailOpacity.value / 100,
}))

const filterEffectLabel = computed(
  () => FILTER_EFFECTS[backgroundFilter.value]?.label ?? null,
)

function backgroundSwatch(value: TextBackgroundValue) {
  if (value.startsWith('#')) return value
  return (
    TEXT_BACKGROUND_OPTIONS.find((option) => option.value === value)?.color ??
    '#0B0B0B'
  )
}

/** La couleur choisie vient-elle du sélecteur libre plutôt que de la palette ? */
function isCustomColor(value: TextBackgroundValue) {
  return value.startsWith('#')
}

/** Couleur affichée par le sélecteur libre : la teinte courante. */
function pickerColor(value: TextBackgroundValue) {
  return isCustomColor(value) ? value : backgroundSwatch(value)
}

function setCustomColor(event: Event, key: TextKey) {
  const input = event.target as HTMLInputElement
  const value = input.value as TextBackgroundValue
  if (key === 'title') titleBackground.value = value
  else if (key === 'subtitle') subtitleBackground.value = value
  else noteBackground.value = value
}

let frame = 0
function draw() {
  const canvas = canvasRef.value
  if (!canvas) return
  layout.value = renderDesign(
    canvas,
    design.value,
    {
      background: backgroundImage.value,
      logo: logoImage.value,
      logo2: logo2Image.value,
    },
    {
      selected: selected.value,
      showGuides: true,
      plainBackground: plainBackground.value,
      backgroundAlign: rousselBackground.value ? 'bottom' : 'center',
      backgroundFill: ROUSSEL_BACKGROUND_FILL,
    },
  )
}

function scheduleDraw() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(draw)
}

watch(design, scheduleDraw, { deep: true })
watch(selected, scheduleDraw)

function clampBoxOffset(
  box: Box | null,
  transform: { x: number; y: number },
) {
  const canvas = canvasRef.value
  if (!box || !canvas) return

  const margin = SAFE_MARGIN
  const maxWidth = canvas.width - margin * 2
  const maxHeight = canvas.height - margin * 2

  let dx = 0
  if (box.width >= maxWidth) {
    dx = canvas.width / 2 - (box.x + box.width / 2)
  } else if (box.x < margin) {
    dx = margin - box.x
  } else if (box.x + box.width > canvas.width - margin) {
    dx = canvas.width - margin - (box.x + box.width)
  }

  let dy = 0
  if (box.height >= maxHeight) {
    dy = canvas.height / 2 - (box.y + box.height / 2)
  } else if (box.y < margin) {
    dy = margin - box.y
  } else if (box.y + box.height > canvas.height - margin) {
    dy = canvas.height - margin - (box.y + box.height)
  }

  if (Math.abs(dx) > 0.5) transform.x += dx
  if (Math.abs(dy) > 0.5) transform.y += dy
}

// Keep text inside the canvas after a resize or a format change.
watch(layout, (result) => {
  if (titleTransform.scale > result.titleMaxScale) {
    titleTransform.scale = result.titleMaxScale
  }
  if (subtitleTransform.scale > result.subtitleMaxScale) {
    subtitleTransform.scale = result.subtitleMaxScale
  }
  if (noteTransform.scale > result.noteMaxScale) {
    noteTransform.scale = result.noteMaxScale
  }
  if (footerLogoTransform.scale > result.footerLogoMaxScale) {
    footerLogoTransform.scale = result.footerLogoMaxScale
  }
  if (footerEmailTransform.scale > result.footerEmailMaxScale) {
    footerEmailTransform.scale = result.footerEmailMaxScale
  }
  clampBoxOffset(result.titleBox, titleTransform)
  clampBoxOffset(result.subtitleBox, subtitleTransform)
  clampBoxOffset(result.noteBox, noteTransform)
  clampBoxOffset(result.footerLogoBox, footerLogoTransform)
  clampBoxOffset(result.footerEmailBox, footerEmailTransform)
})

async function loadFonts() {
  if (!('fonts' in document)) return
  try {
    await Promise.all([
      document.fonts.load('400 120px "Anton"'),
      document.fonts.load('500 44px "Inter"'),
      document.fonts.load('600 18px "Inter"'),
    ])
    await document.fonts.ready
  } catch {
    // Fall back to system fonts if the webfonts cannot load.
  }
}

const backgroundCache = new Map<string, HTMLImageElement>()
let backgroundRequest = 0
let customRequest = 0
const PREVIEW_SIZE = { width: 240, height: 300 }
const PREVIEW_DEBOUNCE = 140
const ALL_FILTER_IDS = FILTER_OPTIONS.map((option) => option.value)
const EFFECT_FILTER_IDS = Object.keys(FILTER_EFFECTS) as FilterId[]

// Les aperçus ne sont calculés qu'à l'ouverture du panneau « Filtres », puis
// seuls ceux qui dépendent du réglage modifié sont recalculés (avec un léger
// debounce pour ne pas saturer le thread principal pendant le glisser).
const backgroundPanelOpen = ref(false)
const filterPanelOpen = ref(false)
const pendingPreviews = new Set<FilterId>()
let pendingPreviewReset = false
let previewTimer: ReturnType<typeof setTimeout> | undefined
let previewRunning = false
let previewRunQueued = false
let disposed = false

function schedulePreviewRun(delay: number) {
  if (previewTimer !== undefined) clearTimeout(previewTimer)
  previewTimer = setTimeout(() => {
    previewTimer = undefined
    void runPreviewQueue()
  }, delay)
}

function requestAllPreviews() {
  filterPreviews.value = {}
  pendingPreviews.clear()
  pendingPreviewReset = true
  for (const id of ALL_FILTER_IDS) pendingPreviews.add(id)
  if (filterPanelOpen.value) schedulePreviewRun(0)
}

function requestFilterPreviews(ids: FilterId[]) {
  if (!filterPanelOpen.value) return
  for (const id of ids) pendingPreviews.add(id)
  schedulePreviewRun(PREVIEW_DEBOUNCE)
}

/**
 * Calcule les aperçus en petites dimensions et cède la main entre deux
 * filtres pour ne pas figer l'interface. Une exécution n'est lancée que par
 * `schedulePreviewRun` afin que le debounce reste effectif pendant un glisser.
 */
async function runPreviewQueue() {
  if (disposed) return
  if (previewRunning) {
    previewRunQueued = true
    return
  }
  previewRunning = true
  try {
    do {
      previewRunQueued = false
      if (!filterPanelOpen.value) break

      if (pendingPreviewReset) {
        filterPreviews.value = {}
        pendingPreviewReset = false
        pendingPreviews.clear()
        for (const id of ALL_FILTER_IDS) pendingPreviews.add(id)
      }
      if (pendingPreviews.size === 0) break

      const ids = [...pendingPreviews]
      pendingPreviews.clear()
      const image = backgroundImage.value
      if (!image) break

      const poster = {
        accent: posterAccent.value,
        levels: posterLevels.value,
        density: posterDensity.value,
      }
      const effect = filterEffect.value
      const previews: Partial<Record<FilterId, string>> = {
        ...filterPreviews.value,
      }

      for (let index = 0; index < ids.length; index += 1) {
        if (!filterPanelOpen.value || disposed) return
        // Le fond a changé pendant le calcul : on abandonne ce lot et le
        // prochain passage reconstruira tout avec la nouvelle image.
        if (backgroundImage.value !== image) {
          for (const rest of ids.slice(index)) pendingPreviews.add(rest)
          pendingPreviewReset = true
          break
        }
        const id = ids[index]
        const canvas = renderFilteredImage(
          image,
          id,
          PREVIEW_SIZE.width,
          PREVIEW_SIZE.height,
          poster,
          effect,
        )
        if (backgroundImage.value !== image) {
          for (const rest of ids.slice(index)) pendingPreviews.add(rest)
          pendingPreviewReset = true
          break
        }
        if (canvas) {
          previews[id] = canvas.toDataURL('image/jpeg', 0.82)
          filterPreviews.value = { ...previews }
        }
        if (ids.length > 1) {
          await new Promise((resolve) => setTimeout(resolve, 0))
        }
      }
    } while (previewRunQueued && filterPanelOpen.value && !disposed)
  } finally {
    previewRunning = false
  }
}

function onBackgroundPanelToggle(event: Event) {
  backgroundPanelOpen.value = (event.currentTarget as HTMLDetailsElement).open
}

function onFilterPanelToggle(event: Event) {
  filterPanelOpen.value = (event.currentTarget as HTMLDetailsElement).open
  if (filterPanelOpen.value) {
    requestAllPreviews()
  } else {
    if (previewTimer !== undefined) {
      clearTimeout(previewTimer)
      previewTimer = undefined
    }
    pendingPreviews.clear()
    pendingPreviewReset = false
  }
}

onBeforeUnmount(() => {
  disposed = true
  if (previewTimer !== undefined) clearTimeout(previewTimer)
  pendingPreviews.clear()
  if (customBackground.value) URL.revokeObjectURL(customBackground.value.src)
})

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

async function loadBackground(id: string) {
  const request = ++backgroundRequest
  const cached = backgroundCache.get(id)
  if (cached) {
    backgroundImage.value = cached
    scheduleDraw()
    return
  }

  const image = await loadImage(getBackground(id).src)
  if (request !== backgroundRequest) return
  if (image) backgroundCache.set(id, image)
  backgroundImage.value = image
  scheduleDraw()
}

async function loadMarks() {
  const [logo, logo2] = await Promise.all([
    loadImage(`${import.meta.env.BASE_URL}brie-senart-logo-light.png`),
    loadImage(`${import.meta.env.BASE_URL}logo2-light.svg`),
  ])
  logoImage.value = logo
  logo2Image.value = logo2
  scheduleDraw()
}

watch(backgroundId, (id) => {
  // Le dernier choix de l'utilisateur prime : un import d'image personnalisée
  // encore en cours est annulé s'il change de fond entre-temps.
  customRequest += 1
  if (id === 'custom') {
    // Invalide toute requête de fond encore en vol : elle ne doit pas
    // écraser le fond personnalisé à son arrivée.
    backgroundRequest += 1
    backgroundImage.value = customBackground.value?.image ?? null
    scheduleDraw()
    return
  }
  void loadBackground(id)
})

watch(backgroundImage, () => {
  requestAllPreviews()
})

// Les réglages de la sérigraphie et des textures ne rafraîchissent que les
// aperçus concernés.
watch([posterAccent, posterLevels, posterDensity], () => {
  requestFilterPreviews(['poster'])
})
watch(filterEffect, () => {
  requestFilterPreviews(EFFECT_FILTER_IDS)
})

// Si on masque les visuels IA alors qu'un d'eux est sélectionné, on revient
// au fond par défaut pour ne pas garder une sélection invisible.
watch(showAiBackgrounds, (visible) => {
  if (visible) return
  const current = backgroundId.value
  if (current !== 'custom' && getBackground(current).ai) {
    backgroundId.value = DEFAULT_BACKGROUND
  }
})

async function onBackgroundFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  const request = ++customRequest
  const src = URL.createObjectURL(file)
  const image = await loadImage(src)
  if (!image || request !== customRequest) {
    URL.revokeObjectURL(src)
    return
  }

  const previous = customBackground.value
  customBackground.value = { label: file.name, src, image }
  backgroundId.value = 'custom'
  backgroundImage.value = image
  scheduleDraw()
  if (previous) URL.revokeObjectURL(previous.src)
}

onMounted(async () => {
  await Promise.all([
    loadFonts(),
    loadBackground(backgroundId.value),
    loadMarks(),
  ])
  draw()
})

// Le canvas n'est monté qu'une fois le site déverrouillé.
watch(unlocked, async (open) => {
  if (!open) return
  await nextTick()
  draw()
})

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function pointFromEvent(event: PointerEvent) {
  const canvas = canvasRef.value
  if (!canvas) return null
  const rect = canvas.getBoundingClientRect()
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  }
}

function isInside(
  box: { x: number; y: number; width: number; height: number },
  point: { x: number; y: number },
) {
  return (
    point.x >= box.x &&
    point.x <= box.x + box.width &&
    point.y >= box.y &&
    point.y <= box.y + box.height
  )
}

function alignOf(key: ElementKey): TextAlign {
  if (key === 'footerLogo' || key === 'footerEmail') return 'center'
  if (key === 'title') return alignTitle.value
  if (key === 'subtitle') return alignSubtitle.value
  return alignNote.value
}

function maxScaleOf(key: ElementKey) {
  if (key === 'footerLogo') return layout.value.footerLogoMaxScale
  if (key === 'footerEmail') return layout.value.footerEmailMaxScale
  if (key === 'title') return layout.value.titleMaxScale
  if (key === 'subtitle') return layout.value.subtitleMaxScale
  return layout.value.noteMaxScale
}

/** Coordonnées du coin du cadre de sélection pour un signe donné. */
function handlePoint(box: Box, sx: number, sy: number) {
  return {
    x: box.x + (sx < 0 ? -SELECTION_PAD : box.width + SELECTION_PAD),
    y: box.y + (sy < 0 ? -SELECTION_PAD : box.height + SELECTION_PAD),
  }
}

function boxFor(key: ElementKey): Box | null {
  if (key === 'footerLogo') return layout.value.footerLogoBox
  if (key === 'footerEmail') return layout.value.footerEmailBox
  if (key === 'title') return layout.value.titleBox
  if (key === 'subtitle') return layout.value.subtitleBox
  return layout.value.noteBox
}

/** Poignée du bloc sélectionné sous le pointeur, s'il y en a une. */
function handleAt(point: { x: number; y: number }) {
  const key = selected.value
  if (!key) return null

  const box = boxFor(key)
  if (!box) return null

  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const handle = handlePoint(box, sx, sy)
      const distance = Math.hypot(point.x - handle.x, point.y - handle.y)
      if (distance <= HANDLE_HIT_RADIUS) return { key, box, sx, sy }
    }
  }

  return null
}

function onPointerDown(event: PointerEvent) {
  if (event.pointerType === 'mouse' && event.button !== 0) return

  const canvas = canvasRef.value
  const point = pointFromEvent(event)
  if (!canvas || !point) return

  const boxes: Record<ElementKey, Box | null> = {
    title: layout.value.titleBox,
    subtitle: layout.value.subtitleBox,
    note: layout.value.noteBox,
    footerLogo: layout.value.footerLogoBox,
    footerEmail: layout.value.footerEmailBox,
  }

  // Un clic sur une poignée du cadre sélectionné redimensionne le bloc.
  const handleHit = handleAt(point)
  if (handleHit) {
    const { key, box: selectedBox, sx, sy } = handleHit
    const transform = transformOf(key)
    const boxCenterX = selectedBox.x + selectedBox.width / 2
    const boxCenterY = selectedBox.y + selectedBox.height / 2
    const oppositeX = boxCenterX - (sx * selectedBox.width) / 2
    const oppositeY = boxCenterY - (sy * selectedBox.height) / 2
    const vectorX = sx * selectedBox.width
    const vectorY = sy * selectedBox.height
    const startProjection =
      ((point.x - oppositeX) * vectorX +
        (point.y - oppositeY) * vectorY) /
      (vectorX * vectorX + vectorY * vectorY || 1)

    dragging.value = {
      pointerId: event.pointerId,
      key,
      mode: 'resize',
      startX: point.x,
      startY: point.y,
      originX: transform.x,
      originY: transform.y,
      originScale: transform.scale,
      boxCenterX,
      boxCenterY,
      boxWidth: selectedBox.width,
      boxHeight: selectedBox.height,
      align: alignOf(key),
      sx,
      sy,
      startProjection,
    }
    canvas.setPointerCapture(event.pointerId)
    event.preventDefault()
    return
  }

  let hit: ElementKey | null = null

  // La signature est dessinée en dernier : on la teste avant les textes,
  // puis la note, qui est dessinée au-dessus du sous-titre.
  for (const key of [
    'footerEmail',
    'footerLogo',
    'note',
    'subtitle',
    'title',
  ] as const) {
    const box = boxes[key]
    if (box && isInside(box, point)) {
      hit = key
      break
    }
  }

  selected.value = hit
  hoveringHandle.value = false
  if (!hit) return

  const box = boxes[hit]
  if (!box) return

  const transform = transformOf(hit)
  dragging.value = {
    pointerId: event.pointerId,
    key: hit,
    mode: 'move',
    startX: point.x,
    startY: point.y,
    originX: transform.x,
    originY: transform.y,
    originScale: transform.scale,
    boxCenterX: box.x + box.width / 2,
    boxCenterY: box.y + box.height / 2,
    boxWidth: box.width,
    boxHeight: box.height,
    align: alignOf(hit),
    sx: 0,
    sy: 0,
    startProjection: 0,
  }
  canvas.setPointerCapture(event.pointerId)
  event.preventDefault()
}

function onPointerMove(event: PointerEvent) {
  const canvas = canvasRef.value
  const point = pointFromEvent(event)
  if (!canvas || !point) return

  const state = dragging.value
  if (!state) {
    hoveringHandle.value = handleAt(point) !== null
    return
  }
  if (event.pointerId !== state.pointerId) return

  const transform = transformOf(state.key)

  if (state.mode === 'resize') {
    const oppositeX = state.boxCenterX - (state.sx * state.boxWidth) / 2
    const oppositeY = state.boxCenterY - (state.sy * state.boxHeight) / 2
    const vectorX = state.sx * state.boxWidth
    const vectorY = state.sy * state.boxHeight
    const projection =
      ((point.x - oppositeX) * vectorX +
        (point.y - oppositeY) * vectorY) /
      (vectorX * vectorX + vectorY * vectorY || 1)
    if (Math.abs(state.startProjection) < 0.0001) return

    const ratio = projection / state.startProjection
    const minScale = 0.4
    const maxScale = Math.max(minScale, maxScaleOf(state.key))
    const nextScale = clamp(state.originScale * ratio, minScale, maxScale)
    const applied = nextScale / state.originScale
    const deltaX = (state.sx * state.boxWidth * (applied - 1)) / 2
    const deltaY = (state.sy * state.boxHeight * (applied - 1)) / 2

    transform.scale = nextScale
    if (state.align === 'left') {
      transform.x =
        state.originX + (state.boxWidth * (1 - applied)) / 2 + deltaX
    } else if (state.align === 'right') {
      transform.x =
        state.originX + (state.boxWidth * (applied - 1)) / 2 + deltaX
    } else {
      transform.x = state.originX + deltaX
    }
    transform.y = state.originY + deltaY
    event.preventDefault()
    return
  }

  const margin = SAFE_MARGIN
  const minX = margin + state.boxWidth / 2
  const maxX = canvas.width - margin - state.boxWidth / 2
  const minY = margin + state.boxHeight / 2
  const maxY = canvas.height - margin - state.boxHeight / 2

  let centerX = state.boxCenterX + (point.x - state.startX)
  let centerY = state.boxCenterY + (point.y - state.startY)
  centerX = minX > maxX ? canvas.width / 2 : clamp(centerX, minX, maxX)
  centerY = minY > maxY ? canvas.height / 2 : clamp(centerY, minY, maxY)

  transform.x = state.originX + (centerX - state.boxCenterX)
  transform.y = state.originY + (centerY - state.boxCenterY)
  event.preventDefault()
}

function onPointerUp(event: PointerEvent) {
  if (dragging.value?.pointerId !== event.pointerId) return
  const canvas = canvasRef.value
  if (canvas?.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId)
  }
  dragging.value = null

  // Met à jour le curseur selon la position finale, sans attendre un mouvement.
  const point = pointFromEvent(event)
  hoveringHandle.value = point ? handleAt(point) !== null : false
}

function resetTransforms() {
  for (const transform of Object.values(transforms)) {
    transform.x = 0
    transform.y = 0
    transform.scale = 1
    transform.fontScale = 1
  }
  for (const transform of Object.values(footerTransforms)) {
    transform.x = 0
    transform.y = 0
    transform.scale = 1
  }
  showFooterLogo.value = true
  showFooterEmail.value = true
  footerLogoOpacity.value = 100
  footerEmailOpacity.value = 100
  selected.value = null
  hoveringHandle.value = false
}

/**
 * Centre les textes et la signature horizontalement : annule les décalages
 * horizontaux et repasse l'alignement au centre, sans toucher à la position
 * verticale ni aux tailles.
 */
function centerTexts() {
  for (const transform of Object.values(transforms)) {
    transform.x = 0
  }
  for (const transform of Object.values(footerTransforms)) {
    transform.x = 0
  }
  alignTitle.value = 'center'
  alignSubtitle.value = 'center'
  alignNote.value = 'center'
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

async function download() {
  if (backgroundId.value !== 'custom') {
    await loadBackground(backgroundId.value)
  }

  const exportCanvas = document.createElement('canvas')
  renderDesign(
    exportCanvas,
    design.value,
    {
      background: backgroundImage.value,
      logo: logoImage.value,
      logo2: logo2Image.value,
    },
    {
      showGuides: false,
      plainBackground: plainBackground.value,
      backgroundAlign: rousselBackground.value ? 'bottom' : 'center',
      backgroundFill: ROUSSEL_BACKGROUND_FILL,
      pixelRatio: exportRatio.value,
    },
  )

  const target =
    exportFormats.find((item) => item.value === exportFormat.value) ??
    exportFormats[0]
  const quality = target.value === 'png' ? undefined : exportQuality.value

  exportCanvas.toBlob(
    (blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const formatLabel =
        formats.find((item) => item.value === format.value)?.label ??
        format.value
      // Le navigateur peut retomber sur PNG si le format demandé n'est pas
      // pris en charge : l'extension suit alors le type réellement produit.
      const ext =
        blob.type === 'image/jpeg'
          ? 'jpg'
          : blob.type === 'image/webp'
            ? 'webp'
            : 'png'
      link.download = `${slugify(title.value) || 'pancarte'} (${slugify(formatLabel)}).${ext}`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    },
    target.mime,
    quality,
  )
}
</script>

<template>
  <div v-if="!unlocked" class="lock">
    <form class="lock-card" @submit.prevent="unlock">
      <div class="brand">
        <span class="brand-dot" aria-hidden="true"></span>
        Pancarte
      </div>
      <p class="lock-hint">
        Cette application est protégée. Saisissez le mot de passe pour
        continuer.
      </p>
      <input
        v-model="password"
        type="password"
        placeholder="Mot de passe"
        autocomplete="current-password"
        aria-label="Mot de passe"
        autofocus
      />
      <button type="submit" class="download">Entrer</button>
      <p v-if="passwordError" class="lock-error" role="alert">
        Mot de passe incorrect.
      </p>
    </form>
  </div>

  <div v-else class="app">
    <header class="topbar">
      <div class="brand">
        <span class="brand-dot" aria-hidden="true"></span>
        Pancarte
      </div>
      <p class="tagline">Stickers &amp; pancartes · Section de Brie-Sénart</p>
    </header>

    <main class="workspace">
      <section class="panel" aria-label="Réglages">
        <details class="group" open>
          <summary>
            <span>Textes</span>
            <span class="group-value">titre · sous-titre · note</span>
          </summary>
          <div class="group-body">
            <p class="field-hint">
              Astuce : tapez <strong>\n</strong> ou <strong>\N</strong> dans un
              texte pour forcer un saut de ligne.
            </p>
            <div class="field">
              <label for="title">Titre</label>
              <input
                id="title"
                v-model="title"
                type="text"
                maxlength="120"
                placeholder="Ex. Liberté de circulation"
                autocomplete="off"
              />
            </div>

            <div class="field">
              <label for="subtitle">
                Sous-titre
                <span class="hint">facultatif · Entrée pour aller à la ligne</span>
              </label>
              <textarea
                id="subtitle"
                v-model="subtitle"
                rows="2"
                maxlength="90"
                placeholder="Ex. et d'installation"
              ></textarea>
            </div>

            <div class="field">
              <label for="note">
                Note
                <span class="hint">facultatif · Entrée pour aller à la ligne</span>
              </label>
              <textarea
                id="note"
                v-model="note"
                rows="2"
                maxlength="120"
                placeholder="Ex. Samedi 14h · place de la mairie"
              ></textarea>
            </div>

          </div>
        </details>

        <details class="group">
          <summary>
            <span>Style</span>
            <span class="group-value">casse du texte</span>
          </summary>
          <div class="group-body">
            <div class="field">
              <span class="label">
                Casse
                <span class="hint">coché : MAJUSCULES · décoché : Initiale</span>
              </span>
              <div class="checks" role="group" aria-label="Casse du texte">
                <label class="check" :class="{ active: uppercaseTitle }">
                  <input v-model="uppercaseTitle" type="checkbox" />
                  Titre
                  <span class="case-preview" aria-hidden="true">{{
                    uppercaseTitle ? 'ABC' : 'Abc'
                  }}</span>
                </label>
                <label class="check" :class="{ active: uppercaseSubtitle }">
                  <input v-model="uppercaseSubtitle" type="checkbox" />
                  Sous-titre
                  <span class="case-preview" aria-hidden="true">{{
                    uppercaseSubtitle ? 'ABC' : 'Abc'
                  }}</span>
                </label>
                <label class="check" :class="{ active: uppercaseNote }">
                  <input v-model="uppercaseNote" type="checkbox" />
                  Note
                  <span class="case-preview" aria-hidden="true">{{
                    uppercaseNote ? 'ABC' : 'Abc'
                  }}</span>
                </label>
              </div>
            </div>

            <div class="field">
              <span class="label">Surligner</span>
              <div class="chips" role="group" aria-label="Surlignage du texte">
                <button
                  type="button"
                  class="chip"
                  :class="{ active: highlightTitle }"
                  :aria-pressed="highlightTitle"
                  @click="highlightTitle = !highlightTitle"
                >
                  <span
                    class="swatch"
                    :style="{ background: backgroundSwatch(titleBackground) }"
                    aria-hidden="true"
                  ></span>
                  Titre
                </button>
                <button
                  type="button"
                  class="chip"
                  :class="{ active: highlightSubtitle }"
                  :aria-pressed="highlightSubtitle"
                  @click="highlightSubtitle = !highlightSubtitle"
                >
                  <span
                    class="swatch"
                    :style="{ background: backgroundSwatch(subtitleBackground) }"
                    aria-hidden="true"
                  ></span>
                  Sous-titre
                </button>
                <button
                  type="button"
                  class="chip"
                  :class="{ active: highlightNote }"
                  :aria-pressed="highlightNote"
                  @click="highlightNote = !highlightNote"
                >
                  <span
                    class="swatch"
                    :style="{ background: backgroundSwatch(noteBackground) }"
                    aria-hidden="true"
                  ></span>
                  Note
                </button>
              </div>
            </div>

            <div class="field">
              <span class="label">
                Ombre
                <span class="hint">sur le texte non surligné</span>
              </span>
              <div class="checks" role="group" aria-label="Ombre du texte">
                <label class="check" :class="{ active: shadowTitle }">
                  <input v-model="shadowTitle" type="checkbox" />
                  Titre
                </label>
                <label class="check" :class="{ active: shadowSubtitle }">
                  <input v-model="shadowSubtitle" type="checkbox" />
                  Sous-titre
                </label>
                <label class="check" :class="{ active: shadowNote }">
                  <input v-model="shadowNote" type="checkbox" />
                  Note
                </label>
              </div>
            </div>
          </div>
        </details>

        <details class="group">
          <summary>
            <span>Format &amp; signature</span>
            <span class="group-value">
              {{ format }} · {{ identityLabel }}
            </span>
          </summary>
          <div class="group-body">
            <div class="field">
              <span class="label">Format</span>
              <div class="segmented" role="group" aria-label="Format d'export">
                <button
                  v-for="item in formats"
                  :key="item.value"
                  type="button"
                  :class="{ active: format === item.value }"
                  :aria-pressed="format === item.value"
                  @click="format = item.value"
                >
                  {{ item.label }}
                  <small>{{ item.ratio }}</small>
                </button>
              </div>
            </div>

            <div class="field">
              <span class="label">Signature</span>
              <div
                class="radios"
                role="radiogroup"
                aria-label="Signature du visuel"
              >
                <label class="radio" :class="{ active: identity === 'pcf' }">
                  <input
                    v-model="identity"
                    type="radio"
                    name="identity"
                    value="pcf"
                  />
                  PCF Brie-Sénart
                </label>
                <label
                  class="radio"
                  :class="{ active: identity === 'cartographe' }"
                >
                  <input
                    v-model="identity"
                    type="radio"
                    name="identity"
                    value="cartographe"
                  />
                  Cartographe encarté
                </label>
                <label
                  class="radio"
                  :class="{ active: identity === 'roussel' }"
                >
                  <input
                    v-model="identity"
                    type="radio"
                    name="identity"
                    value="roussel"
                  />
                  Aucune
                </label>
              </div>
            </div>

            <p class="email-note">
              {{
                identity === 'cartographe'
                  ? 'Signature intégrée · Cartographe encarté'
                  : identity === 'roussel'
                    ? 'Sans signature'
                    : 'Email intégré · section.briesenart@seineetmarne.pcf.fr'
              }}
            </p>
          </div>
        </details>

        <details class="group" @toggle="onBackgroundPanelToggle">
          <summary>
            <span>Fond</span>
            <span class="group-value">{{ backgroundLabel }}</span>
          </summary>
          <div v-if="backgroundPanelOpen" class="group-body">
            <div class="background-grid" role="group" aria-label="Choix du fond">
              <button
                v-for="background in visibleBackgrounds"
                :key="background.id"
                type="button"
                class="background-option"
                :class="{ active: backgroundId === background.id }"
                :aria-pressed="backgroundId === background.id"
                :aria-label="`Fond ${background.label}`"
                :title="background.label"
                @click="backgroundId = background.id"
              >
                <img
                  :src="background.thumb"
                  :alt="`Fond ${background.label}`"
                  loading="lazy"
                  decoding="async"
                />
              </button>
              <button
                v-if="customBackground"
                type="button"
                class="background-option"
                :class="{ active: backgroundId === 'custom' }"
                :aria-pressed="backgroundId === 'custom'"
                aria-label="Fond personnalisé"
                :title="customBackground.label"
                @click="backgroundId = 'custom'"
              >
                <img
                  :src="customBackground.src"
                  alt="Fond personnalisé"
                  decoding="async"
                />
              </button>
              <button
                type="button"
                class="background-option add-background"
                aria-label="Ajouter une image de fond"
                title="Ajouter une image"
                @click="backgroundFileInput?.click()"
              >
                <span aria-hidden="true">+</span>
              </button>
              <input
                ref="backgroundFileInput"
                class="file-input"
                type="file"
                accept="image/*"
                @change="onBackgroundFile"
              />
            </div>
            <label class="check ai-check" :class="{ active: showAiBackgrounds }">
              <input v-model="showAiBackgrounds" type="checkbox" />
              Inclure les images générées par IA
              <span class="hint">({{ aiBackgroundsCount }})</span>
            </label>
          </div>
        </details>

        <details class="group" @toggle="onFilterPanelToggle">
          <summary>
            <span>Filtres</span>
            <span class="group-value">{{ filterLabel }}</span>
          </summary>
          <div v-if="filterPanelOpen" class="group-body">
            <div class="filter-grid" role="group" aria-label="Filtre du fond">
              <button
                v-for="option in FILTER_OPTIONS"
                :key="option.value"
                type="button"
                class="filter-option"
                :class="{ active: backgroundFilter === option.value }"
                :aria-pressed="backgroundFilter === option.value"
                :aria-label="`Filtre ${option.label}`"
                :title="option.label"
                @click="backgroundFilter = option.value"
              >
                <img
                  v-if="filterPreviews[option.value]"
                  :src="filterPreviews[option.value]"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <span v-else class="filter-preview-empty" aria-hidden="true"></span>
                <span class="filter-name">{{ option.label }}</span>
              </button>
            </div>

            <div v-if="backgroundFilter !== 'none'" class="field">
              <span class="label">
                Intensité
                <span class="hint">
                  {{ Math.round(filterIntensity * 100) }} %
                </span>
              </span>
              <input
                v-model.number="filterIntensity"
                type="range"
                min="0.05"
                max="1"
                step="0.01"
                aria-label="Intensité du filtre"
              />
            </div>

            <div v-if="filterEffectLabel" class="field">
              <span class="label">
                {{ filterEffectLabel }}
                <span class="hint">
                  {{ Math.round(filterEffect * 100) }} %
                </span>
              </span>
              <input
                v-model.number="filterEffect"
                type="range"
                min="0"
                max="1"
                step="0.02"
                :aria-label="filterEffectLabel"
              />
            </div>

            <template v-if="backgroundFilter === 'poster'">
              <div class="field">
                <span class="label">Encre complémentaire</span>
                <div
                  class="color-options"
                  role="group"
                  aria-label="Encre de la sérigraphie"
                >
                  <button
                    v-for="option in POSTER_ACCENTS"
                    :key="option.value"
                    type="button"
                    class="color-option"
                    :class="{ active: posterAccent === option.value }"
                    :style="{ '--swatch': option.color }"
                    :aria-pressed="posterAccent === option.value"
                    :aria-label="`Encre ${option.label.toLowerCase()}`"
                    :title="option.label"
                    @click="posterAccent = option.value"
                  >
                    <span class="color-dot" aria-hidden="true"></span>
                  </button>
                </div>
              </div>

              <div class="field">
                <span class="label">
                  Aplats
                  <span class="hint">{{ posterLevels }}</span>
                </span>
                <input
                  v-model.number="posterLevels"
                  type="range"
                  min="3"
                  max="7"
                  step="1"
                  aria-label="Nombre d'aplats de la sérigraphie"
                />
              </div>

              <div class="field">
                <span class="label">
                  Densité de l'encre
                  <span class="hint">
                    {{ Math.round(posterDensity * 100) }} %
                  </span>
                </span>
                <input
                  v-model.number="posterDensity"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  aria-label="Densité de l'encre complémentaire"
                />
              </div>
            </template>
          </div>
        </details>

        <details class="group">
          <summary>
            <span>Couleurs du texte</span>
            <span class="group-value">aplats</span>
          </summary>
          <div class="group-body">
            <div class="field">
              <span class="label">
                Couleur des aplats
                <span class="hint">titre, sous-titre et note</span>
              </span>
              <div class="color-rows">
                <div class="color-row">
                  <span class="color-label">Titre</span>
                  <div
                    class="color-options"
                    role="group"
                    aria-label="Couleur de fond du titre"
                  >
                    <button
                      v-for="option in TEXT_BACKGROUND_OPTIONS"
                      :key="`title-${option.value}`"
                      type="button"
                      class="color-option"
                      :class="{ active: titleBackground === option.value }"
                      :style="{ '--swatch': option.color }"
                      :aria-pressed="titleBackground === option.value"
                      :aria-label="`Titre : fond ${option.label.toLowerCase()}`"
                      :title="option.label"
                      @click="titleBackground = option.value"
                    >
                      <span class="color-dot" aria-hidden="true"></span>
                    </button>
                    <label
                      class="color-option custom-color"
                      :class="{ active: isCustomColor(titleBackground) }"
                      :style="{ '--swatch': pickerColor(titleBackground) }"
                      title="Couleur personnalisée"
                    >
                      <input
                        type="color"
                        :value="pickerColor(titleBackground)"
                        aria-label="Couleur personnalisée du titre"
                        @input="setCustomColor($event, 'title')"
                      />
                      <span class="color-dot" aria-hidden="true"></span>
                    </label>
                  </div>
                </div>
                <div class="color-row">
                  <span class="color-label">Sous-titre</span>
                  <div
                    class="color-options"
                    role="group"
                    aria-label="Couleur de fond du sous-titre"
                  >
                    <button
                      v-for="option in TEXT_BACKGROUND_OPTIONS"
                      :key="`subtitle-${option.value}`"
                      type="button"
                      class="color-option"
                      :class="{ active: subtitleBackground === option.value }"
                      :style="{ '--swatch': option.color }"
                      :aria-pressed="subtitleBackground === option.value"
                      :aria-label="`Sous-titre : fond ${option.label.toLowerCase()}`"
                      :title="option.label"
                      @click="subtitleBackground = option.value"
                    >
                      <span class="color-dot" aria-hidden="true"></span>
                    </button>
                    <label
                      class="color-option custom-color"
                      :class="{ active: isCustomColor(subtitleBackground) }"
                      :style="{ '--swatch': pickerColor(subtitleBackground) }"
                      title="Couleur personnalisée"
                    >
                      <input
                        type="color"
                        :value="pickerColor(subtitleBackground)"
                        aria-label="Couleur personnalisée du sous-titre"
                        @input="setCustomColor($event, 'subtitle')"
                      />
                      <span class="color-dot" aria-hidden="true"></span>
                    </label>
                  </div>
                </div>
                <div class="color-row">
                  <span class="color-label">Note</span>
                  <div
                    class="color-options"
                    role="group"
                    aria-label="Couleur de fond de la note"
                  >
                    <button
                      v-for="option in TEXT_BACKGROUND_OPTIONS"
                      :key="`note-${option.value}`"
                      type="button"
                      class="color-option"
                      :class="{ active: noteBackground === option.value }"
                      :style="{ '--swatch': option.color }"
                      :aria-pressed="noteBackground === option.value"
                      :aria-label="`Note : fond ${option.label.toLowerCase()}`"
                      :title="option.label"
                      @click="noteBackground = option.value"
                    >
                      <span class="color-dot" aria-hidden="true"></span>
                    </button>
                    <label
                      class="color-option custom-color"
                      :class="{ active: isCustomColor(noteBackground) }"
                      :style="{ '--swatch': pickerColor(noteBackground) }"
                      title="Couleur personnalisée"
                    >
                      <input
                        type="color"
                        :value="pickerColor(noteBackground)"
                        aria-label="Couleur personnalisée de la note"
                        @input="setCustomColor($event, 'note')"
                      />
                      <span class="color-dot" aria-hidden="true"></span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </details>

        <details class="group" open>
          <summary>
            <span>Position &amp; taille</span>
            <span class="group-value">glisser · redimensionner</span>
          </summary>
          <div class="group-body">
            <p class="field-hint">
              Cliquez-glissez un texte pour le déplacer. La taille de police
              recompose le texte, le zoom agrandit ou réduit le bloc entier
              (comme les poignées du cadre).
            </p>
            <div class="text-controls">
            <div
              class="text-control"
              :class="{ active: selected === 'title' }"
              @pointerdown="selected = 'title'"
            >
              <div class="text-control-head">
                <span>Titre <span class="hint">police</span></span>
                <span class="scale-value">
                  {{ Math.round(titleTransform.fontScale * 100) }} %
                  <template v-if="layout.titleFontSize">
                    · {{ Math.round(layout.titleFontSize) }} px
                  </template>
                </span>
              </div>
              <input
                v-model.number="titleTransform.fontScale"
                type="range"
                min="0.4"
                max="1"
                step="0.01"
                aria-label="Taille de la police du titre"
              />
              <div class="text-control-head zoom-head">
                <span>
                  Zoom <span class="hint">poignées</span>
                </span>
                <span class="scale-value">
                  {{ Math.round(titleTransform.scale * 100) }} %
                </span>
              </div>
              <input
                v-model.number="titleTransform.scale"
                type="range"
                min="0.4"
                :max="Math.max(0.4, layout.titleMaxScale)"
                step="0.01"
                aria-label="Zoom du titre"
              />
              <div class="text-control-head angle-head">
                <span>
                  Angle <span class="hint">ligne du haut</span>
                </span>
                <span class="scale-value">
                  {{ titleAngle.toFixed(1).replace('.', ',') }}°
                </span>
              </div>
              <input
                v-model.number="titleAngle"
                type="range"
                min="-12"
                max="12"
                step="0.1"
                :disabled="!highlightTitle"
                :title="
                  highlightTitle
                    ? 'Angle de la ligne du haut'
                    : 'Activez le surlignage du titre pour incliner la ligne'
                "
                aria-label="Angle de la ligne du haut du titre"
              />
              <div
                class="align-options"
                role="group"
                aria-label="Alignement du titre"
              >
                <button
                  v-for="option in alignOptions"
                  :key="option.value"
                  type="button"
                  :class="{ active: alignTitle === option.value }"
                  :aria-pressed="alignTitle === option.value"
                  :aria-label="`Titre : aligner ${option.label.toLowerCase()}`"
                  :title="option.label"
                  @click="alignTitle = option.value"
                >
                  <svg
                    class="align-icon"
                    viewBox="0 0 16 14"
                    aria-hidden="true"
                  >
                    <rect
                      v-for="(bar, index) in alignIconBars(option.value)"
                      :key="index"
                      :x="bar.x"
                      :y="bar.y"
                      :width="bar.width"
                      height="2"
                      rx="1"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div
              class="text-control"
              :class="{ active: selected === 'subtitle' }"
              @pointerdown="selected = 'subtitle'"
            >
              <div class="text-control-head">
                <span>Sous-titre <span class="hint">police</span></span>
                <span class="scale-value">
                  {{ Math.round(subtitleTransform.fontScale * 100) }} %
                  <template v-if="layout.subtitleFontSize">
                    · {{ Math.round(layout.subtitleFontSize) }} px
                  </template>
                </span>
              </div>
              <input
                v-model.number="subtitleTransform.fontScale"
                type="range"
                min="0.4"
                max="1"
                step="0.01"
                aria-label="Taille de la police du sous-titre"
              />
              <div class="text-control-head zoom-head">
                <span>
                  Zoom <span class="hint">poignées</span>
                </span>
                <span class="scale-value">
                  {{ Math.round(subtitleTransform.scale * 100) }} %
                </span>
              </div>
              <input
                v-model.number="subtitleTransform.scale"
                type="range"
                min="0.4"
                :max="Math.max(0.4, layout.subtitleMaxScale)"
                step="0.01"
                aria-label="Zoom du sous-titre"
              />
              <div class="text-control-head angle-head">
                <span>
                  Angle <span class="hint">bloc entier</span>
                </span>
                <span class="scale-value">
                  {{ subtitleAngle.toFixed(1).replace('.', ',') }}°
                </span>
              </div>
              <input
                v-model.number="subtitleAngle"
                type="range"
                min="-12"
                max="12"
                step="0.1"
                aria-label="Angle du sous-titre"
              />
              <div
                class="align-options"
                role="group"
                aria-label="Alignement du sous-titre"
              >
                <button
                  v-for="option in alignOptions"
                  :key="option.value"
                  type="button"
                  :class="{ active: alignSubtitle === option.value }"
                  :aria-pressed="alignSubtitle === option.value"
                  :aria-label="`Sous-titre : aligner ${option.label.toLowerCase()}`"
                  :title="option.label"
                  @click="alignSubtitle = option.value"
                >
                  <svg
                    class="align-icon"
                    viewBox="0 0 16 14"
                    aria-hidden="true"
                  >
                    <rect
                      v-for="(bar, index) in alignIconBars(option.value)"
                      :key="index"
                      :x="bar.x"
                      :y="bar.y"
                      :width="bar.width"
                      height="2"
                      rx="1"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div
              class="text-control"
              :class="{ active: selected === 'note' }"
              @pointerdown="selected = 'note'"
            >
              <div class="text-control-head">
                <span>Note <span class="hint">police</span></span>
                <span class="scale-value">
                  {{ Math.round(noteTransform.fontScale * 100) }} %
                  <template v-if="layout.noteFontSize">
                    · {{ Math.round(layout.noteFontSize) }} px
                  </template>
                </span>
              </div>
              <input
                v-model.number="noteTransform.fontScale"
                type="range"
                min="0.4"
                max="1"
                step="0.01"
                aria-label="Taille de la police de la note"
              />
              <div class="text-control-head zoom-head">
                <span>
                  Zoom <span class="hint">poignées</span>
                </span>
                <span class="scale-value">
                  {{ Math.round(noteTransform.scale * 100) }} %
                </span>
              </div>
              <input
                v-model.number="noteTransform.scale"
                type="range"
                min="0.4"
                :max="Math.max(0.4, layout.noteMaxScale)"
                step="0.01"
                aria-label="Zoom de la note"
              />
              <div
                class="align-options"
                role="group"
                aria-label="Alignement de la note"
              >
                <button
                  v-for="option in alignOptions"
                  :key="option.value"
                  type="button"
                  :class="{ active: alignNote === option.value }"
                  :aria-pressed="alignNote === option.value"
                  :aria-label="`Note : aligner ${option.label.toLowerCase()}`"
                  :title="option.label"
                  @click="alignNote = option.value"
                >
                  <svg
                    class="align-icon"
                    viewBox="0 0 16 14"
                    aria-hidden="true"
                  >
                    <rect
                      v-for="(bar, index) in alignIconBars(option.value)"
                      :key="index"
                      :x="bar.x"
                      :y="bar.y"
                      :width="bar.width"
                      height="2"
                      rx="1"
                    />
                  </svg>
                </button>
              </div>
            </div>

              <div class="reset-actions">
                <button
                  type="button"
                  class="recenter-button"
                  @click="centerTexts"
                >
                  Tout centrer
                </button>
                <button
                  type="button"
                  class="reset-link"
                  @click="resetTransforms"
                >
                  Réinitialiser positions et tailles
                </button>
              </div>
            </div>
          </div>
        </details>

        <details class="group">
          <summary>
            <span>Signature en bas</span>
            <span class="group-value">logo · email</span>
          </summary>
          <div class="group-body">
            <p class="field-hint">
              Déplacez, redimensionnez ou masquez le logo et l'email posés en
              bas du visuel. Ils se sélectionnent aussi directement sur
              l'aperçu.
            </p>
            <p v-if="identity === 'roussel'" class="field-hint">
              La signature « Aucune » est déjà intégrée au visuel : ces réglages
              ne s'appliquent pas.
            </p>

            <div
              class="text-control"
              :class="{ active: selected === 'footerLogo' }"
              @pointerdown="selected = 'footerLogo'"
            >
              <div class="text-control-head">
                <span>Logo</span>
                <label class="check" :class="{ active: showFooterLogo }">
                  <input v-model="showFooterLogo" type="checkbox" />
                  Afficher
                </label>
              </div>
              <div class="text-control-head zoom-head">
                <span>Taille</span>
                <span class="scale-value">
                  {{ Math.round(footerLogoTransform.scale * 100) }} %
                </span>
              </div>
              <input
                v-model.number="footerLogoTransform.scale"
                type="range"
                min="0.4"
                :max="Math.max(0.4, layout.footerLogoMaxScale)"
                step="0.01"
                aria-label="Taille du logo"
              />
              <div class="text-control-head zoom-head">
                <span>Décalage horizontal</span>
                <span class="scale-value">
                  {{ Math.round(footerLogoTransform.x) }} px
                </span>
              </div>
              <input
                v-model.number="footerLogoTransform.x"
                type="range"
                :min="-dimensions.width / 2"
                :max="dimensions.width / 2"
                step="1"
                aria-label="Position horizontale du logo"
              />
              <div class="text-control-head zoom-head">
                <span>Décalage vertical</span>
                <span class="scale-value">
                  {{ Math.round(footerLogoTransform.y) }} px
                </span>
              </div>
              <input
                v-model.number="footerLogoTransform.y"
                type="range"
                :min="-dimensions.height + 120"
                max="40"
                step="1"
                aria-label="Position verticale du logo"
              />
              <div class="text-control-head zoom-head">
                <span>Opacité</span>
                <span class="scale-value">{{ footerLogoOpacity }} %</span>
              </div>
              <input
                v-model.number="footerLogoOpacity"
                type="range"
                min="0"
                max="100"
                step="1"
                aria-label="Opacité du logo"
              />
            </div>

            <div
              class="text-control"
              :class="{ active: selected === 'footerEmail' }"
              @pointerdown="selected = 'footerEmail'"
            >
              <div class="text-control-head">
                <span>Email</span>
                <label class="check" :class="{ active: showFooterEmail }">
                  <input v-model="showFooterEmail" type="checkbox" />
                  Afficher
                </label>
              </div>
              <div class="text-control-head zoom-head">
                <span>Taille</span>
                <span class="scale-value">
                  {{ Math.round(footerEmailTransform.scale * 100) }} %
                </span>
              </div>
              <input
                v-model.number="footerEmailTransform.scale"
                type="range"
                min="0.4"
                :max="Math.max(0.4, layout.footerEmailMaxScale)"
                step="0.01"
                aria-label="Taille de l'email"
              />
              <div class="text-control-head zoom-head">
                <span>Décalage horizontal</span>
                <span class="scale-value">
                  {{ Math.round(footerEmailTransform.x) }} px
                </span>
              </div>
              <input
                v-model.number="footerEmailTransform.x"
                type="range"
                :min="-dimensions.width / 2"
                :max="dimensions.width / 2"
                step="1"
                aria-label="Position horizontale de l'email"
              />
              <div class="text-control-head zoom-head">
                <span>Décalage vertical</span>
                <span class="scale-value">
                  {{ Math.round(footerEmailTransform.y) }} px
                </span>
              </div>
              <input
                v-model.number="footerEmailTransform.y"
                type="range"
                :min="-dimensions.height + 120"
                max="40"
                step="1"
                aria-label="Position verticale de l'email"
              />
              <div class="text-control-head zoom-head">
                <span>Opacité</span>
                <span class="scale-value">{{ footerEmailOpacity }} %</span>
              </div>
              <input
                v-model.number="footerEmailOpacity"
                type="range"
                min="0"
                max="100"
                step="1"
                aria-label="Opacité de l'email"
              />
            </div>

            <div class="reset-actions">
              <button
                type="button"
                class="recenter-button"
                @click="centerTexts"
              >
                Tout centrer
              </button>
              <button
                type="button"
                class="reset-link"
                @click="resetTransforms"
              >
                Réinitialiser positions et tailles
              </button>
            </div>
          </div>
        </details>

        <div class="field">
          <span class="label">Résolution</span>
          <div class="segmented" role="group" aria-label="Résolution d'export">
            <button
              type="button"
              :class="{ active: !exportHd }"
              :aria-pressed="!exportHd"
              @click="exportHd = false"
            >
              Standard
              <small>1080</small>
            </button>
            <button
              type="button"
              :class="{ active: exportHd }"
              :aria-pressed="exportHd"
              @click="exportHd = true"
            >
              HD
              <small>×2</small>
            </button>
          </div>
        </div>

        <div class="field">
          <span class="label">Fichier</span>
          <div class="segmented" role="group" aria-label="Format du fichier">
            <button
              v-for="item in exportFormats"
              :key="item.value"
              type="button"
              :class="{ active: exportFormat === item.value }"
              :aria-pressed="exportFormat === item.value"
              @click="exportFormat = item.value"
            >
              {{ item.label }}
              <small>{{ item.hint }}</small>
            </button>
          </div>
        </div>

        <div v-if="exportIsLossy" class="field">
          <span class="label">
            Qualité
            <span class="hint">{{ Math.round(exportQuality * 100) }} %</span>
          </span>
          <input
            v-model.number="exportQuality"
            type="range"
            min="0.4"
            max="0.95"
            step="0.05"
            aria-label="Qualité de compression du fichier"
          />
        </div>

        <button class="download" type="button" @click="download">
          Télécharger le {{ exportFormatLabel }}
        </button>
        <p class="size-note">Export {{ exportSize }} · {{ exportFormatLabel }}</p>
      </section>

      <section class="stage" aria-label="Aperçu">
        <canvas
          ref="canvasRef"
          class="canvas"
          :class="{
            grabbing: dragging !== null && dragging.mode !== 'resize',
            'handle-hover': hoveringHandle || dragging?.mode === 'resize',
          }"
          aria-label="Aperçu du sticker"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
          @pointerleave="hoveringHandle = false"
        >
          Votre navigateur ne prend pas en charge le rendu Canvas.
        </canvas>
      </section>
    </main>
  </div>
</template>

