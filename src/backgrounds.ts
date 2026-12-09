export interface BackgroundOption {
  id: string
  label: string
  src: string
  thumb: string
  /** Fond uni généré (par opposition à un visuel photographique). */
  plain: boolean
}

interface BackgroundSource {
  id: string
  label: string
  file: string
}

interface PlainSource {
  id: string
  label: string
  color: string
}

// Les visuels d'origine sont dans `images/background`. Les versions servies
// par l'application sont optimisées dans `public/backgrounds`.
const SOURCES: BackgroundSource[] = [
  {
    id: 'soleil',
    label: 'Soleil levant',
    file: '26deb845-96af-4733-b1a7-26858b82bfdd',
  },
  {
    id: 'rayons',
    label: 'Rayons',
    file: '3169a113-c181-4b37-9b84-77fcbf5136b6',
  },
  {
    id: 'ville',
    label: 'Ville debout',
    file: '381215ec-e284-4f7e-a433-1fbc07da5833',
  },
  {
    id: 'generations',
    label: 'Générations',
    file: '46095418-886c-430f-b22e-7f8377439ecd',
  },
  {
    id: 'trame',
    label: 'Trame rouge',
    file: '58fdc65e-343e-4c51-b488-9022688b601c',
  },
  {
    id: 'portrait',
    label: 'Portrait',
    file: '7dd1a63b-a183-4976-becc-600d855c3eec',
  },
  {
    id: 'maree',
    label: 'Marée humaine',
    file: '893165f7-5e15-444e-b200-97010506315d',
  },
  {
    id: 'envol',
    label: 'Envol',
    file: 'b12b77e6-3685-4e41-9bfe-d0e5ed71720d',
  },
]

// Fonds unis texturés, dans la palette de la section.
const PLAIN_SOURCES: PlainSource[] = [
  { id: 'uni-rouge', label: 'Rouge grainé', color: '#E30613' },
  { id: 'uni-creme', label: 'Crème grainée', color: '#F4F1EA' },
  { id: 'uni-sable', label: 'Sable grainé', color: '#E7D3BC' },
  { id: 'uni-bleu-nuit', label: 'Bleu nuit grainé', color: '#1F2E50' },
  { id: 'uni-orange', label: 'Orange grainé', color: '#F4971C' },
  { id: 'uni-bleu-vert', label: 'Bleu-vert grainé', color: '#138277' },
  { id: 'uni-noir', label: 'Noir grainé', color: '#0B0B0B' },
]

function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path}`
}

/** Luminance perçue (0 à 1) d'une couleur hexadécimale. */
function luminance(hex: string) {
  const value = hex.replace('#', '')
  const channel = (offset: number) =>
    parseInt(value.slice(offset, offset + 2), 16) / 255
  return (
    0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4)
  )
}

/**
 * Texture papier procédurale : couleur unie, taches douces, grain fin,
 * lumière du haut et léger halo. Les effets clairs sont dosés selon la
 * luminosité du fond pour ne pas laver les couleurs sombres.
 * Rendu une fois puis mis en cache.
 */
function textureDataUrl(color: string, width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) return color

  const lum = luminance(color)
  // Quasi nul sur le noir, proche de 1 sur les fonds clairs.
  const white = Math.max(0, Math.min(1, (lum - 0.04) / 0.7))

  ctx.fillStyle = color
  ctx.fillRect(0, 0, width, height)

  // Taches claires et sombres, comme les fibres d'une feuille de papier.
  const spots = Math.round((width * height) / 20000)
  for (let i = 0; i < spots; i += 1) {
    const x = Math.random() * width
    const y = Math.random() * height
    const radius = (0.15 + Math.random() * 0.45) * Math.max(width, height)
    const isLight = Math.random() > 0.15
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
    gradient.addColorStop(
      0,
      isLight
        ? `rgba(255, 255, 255, ${(0.012 + 0.023 * white).toFixed(3)})`
        : 'rgba(0, 0, 0, 0.012)',
    )
    gradient.addColorStop(
      1,
      isLight ? 'rgba(255, 255, 255, 0)' : 'rgba(0, 0, 0, 0)',
    )
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
  }

  // Grain fin.
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  const amplitude = 8
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * amplitude
    data[i] += noise
    data[i + 1] += noise
    data[i + 2] += noise
  }
  ctx.putImageData(image, 0, 0)

  // Lumière blanche en haut, sans ombre portée.
  const light = ctx.createLinearGradient(0, 0, 0, height)
  light.addColorStop(0, `rgba(255, 255, 255, ${(0.015 + 0.045 * white).toFixed(3)})`)
  light.addColorStop(0.55, 'rgba(255, 255, 255, 0)')
  light.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, width, height)

  // Halo lumineux au centre plutôt qu'une vignette sombre.
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.42,
    Math.min(width, height) * 0.1,
    width / 2,
    height * 0.42,
    Math.hypot(width, height) * 0.55,
  )
  glow.addColorStop(0, `rgba(255, 255, 255, ${(0.008 + 0.052 * white).toFixed(3)})`)
  glow.addColorStop(0.6, `rgba(255, 255, 255, ${(0.003 + 0.017 * white).toFixed(3)})`)
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  return canvas.toDataURL('image/jpeg', 0.88)
}

const TEXTURE_SIZE = { width: 1080, height: 1350 }
const THUMB_SIZE = { width: 216, height: 270 }

/**
 * Fond uni : les images texturées sont générées à la demande puis mises en
 * cache, pour ne pas ralentir le démarrage.
 */
function plainBackground(source: PlainSource): BackgroundOption {
  let src: string | undefined
  let thumb: string | undefined

  return {
    id: source.id,
    label: source.label,
    plain: true,
    get src() {
      return (src ??= textureDataUrl(
        source.color,
        TEXTURE_SIZE.width,
        TEXTURE_SIZE.height,
      ))
    },
    get thumb() {
      return (thumb ??= textureDataUrl(
        source.color,
        THUMB_SIZE.width,
        THUMB_SIZE.height,
      ))
    },
  }
}

export const BACKGROUNDS: BackgroundOption[] = [
  ...SOURCES.map((source) => ({
    id: source.id,
    label: source.label,
    plain: false,
    src: asset(`backgrounds/${source.file}.jpg`),
    thumb: asset(`backgrounds/thumbs/${source.file}.jpg`),
  })),
  ...PLAIN_SOURCES.map(plainBackground),
]

export const DEFAULT_BACKGROUND = BACKGROUNDS[0].id

export function getBackground(id: string) {
  return BACKGROUNDS.find((background) => background.id === id) ?? BACKGROUNDS[0]
}
