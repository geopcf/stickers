export interface BackgroundOption {
  id: string
  label: string
  src: string
  thumb: string
  /** Fond uni généré (par opposition à un visuel photographique). */
  plain: boolean
  /** Visuel généré par IA, masqué par défaut dans le menu. */
  ai: boolean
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
    id: 'roussel-2027',
    label: 'Roussel 2027',
    file: 'roussel2027',
  },
  {
    id: 'vivre',
    label: 'Vivre',
    file: 'vivre',
  },
  {
    id: 'vivre-2',
    label: 'Vivre II',
    file: 'vivre2',
  },
  {
    id: 'vivre-3',
    label: 'Vivre III',
    file: 'vivre3',
  },
  {
    id: 'vivre-4',
    label: 'Vivre IV',
    file: 'vivre4',
  },
  {
    id: 'vivre-5',
    label: 'Vivre V',
    file: 'vivre5',
  },
  {
    id: 'vivre-6',
    label: 'Vivre VI',
    file: 'vivre6',
  },
  {
    id: 'vivre-7',
    label: 'Vivre VII',
    file: 'vivre7',
  },
  {
    id: 'vivre-8',
    label: 'Vivre VIII',
    file: 'vivre8',
  },
  {
    id: 'vivre-9',
    label: 'Vivre IX',
    file: 'vivre9',
  },
  {
    id: 'vivre-10',
    label: 'Vivre X',
    file: 'vivre10',
  },
  {
    id: 'produire',
    label: 'Produire',
    file: 'produire',
  },
  {
    id: 'vote',
    label: 'Vote',
    file: 'vote',
  },
  {
    id: 'manif',
    label: 'Manif',
    file: 'manif',
  },
  {
    id: 'megaphone',
    label: 'Mégaphone',
    file: 'megaphone',
  },
  {
    id: 'drapeau',
    label: 'Drapeau',
    file: 'drapeau',
  },
  {
    id: 'poing-leve',
    label: 'Poing levé',
    file: 'poing',
  },
  {
    id: 'huile',
    label: 'Huile',
    file: 'huile',
  },
  {
    id: 'palestine',
    label: 'Palestine',
    file: 'palestine',
  },
  {
    id: 'oas',
    label: "Contre l'OAS",
    file: 'oas',
  },
  {
    id: 'empreinte-2050',
    label: 'Empreinte 2050',
    file: 'empreinte2050',
  },
]

// Visuels générés par IA, masqués par défaut dans le menu.
const AI_SOURCES: BackgroundSource[] = [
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
  {
    id: 'poing-ouvrier',
    label: 'Poing ouvrier',
    file: '16d0e4a6-0058-4bbb-80a8-99c109427ce6',
  },
  {
    id: 'cite-rouge',
    label: 'Cité rouge',
    file: '16d7ac9e-10cf-4f66-8dab-add76fe611cb',
  },
  {
    id: 'drapeau-dresse',
    label: 'Drapeau dressé',
    file: '1aeb63e1-7f17-40ec-9800-33d3c513920b',
  },
  {
    id: 'drapeau-au-vent',
    label: 'Drapeau au vent',
    file: '581097eb-abd2-4a14-b7db-36aba5c12c55',
  },
  {
    id: 'vers-l-avenir',
    label: "Vers l'avenir",
    file: '9494b617-8ccd-4dd7-8f06-6bd9d03b42a5',
  },
  {
    id: 'marche-ouvriere',
    label: 'Marche ouvrière',
    file: '9a1fe714-3573-404d-bdee-4582da303902',
  },
  {
    id: 'femmes-debout',
    label: 'Femmes debout',
    file: 'bb3ed757-9aca-4747-815b-ea4d1d6543dc',
  },
  {
    id: 'poing-etoile',
    label: 'Poing et étoile',
    file: 'bb600add-e732-4a1f-807c-fec134c00abf',
  },
  {
    id: 'peuple-debout',
    label: 'Peuple debout',
    file: 'cd87877d-84f2-4496-9adf-f020dd79ecd2',
  },
  {
    id: 'esperance',
    label: 'Espérance',
    file: 'df197c16-ecfe-403a-a28e-63d81b71ea46',
  },
  {
    id: 'jeunesse-en-marche',
    label: 'Jeunesse en marche',
    file: 'e70cfce3-92af-4dc2-b53d-37862c3deea8',
  },
  {
    id: 'soleil-des-usines',
    label: 'Soleil des usines',
    file: 'f794996a-fe15-4294-9e12-07acd0b7d514',
  },
  {
    id: 'releve',
    label: 'Relève',
    file: 'fae64f09-e177-49b2-9348-3752fb35c2c3',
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
  // Teintes complémentaires, appariées : doré/prune, ciel/bordeaux,
  // forêt/rose, puis l'ardoise comme neutre.
  { id: 'uni-jaune-dore', label: 'Jaune doré grainé', color: '#E9B949' },
  { id: 'uni-prune', label: 'Prune grainé', color: '#5B3A63' },
  { id: 'uni-bleu-ciel', label: 'Bleu ciel grainé', color: '#8FB8D8' },
  { id: 'uni-bordeaux', label: 'Bordeaux grainé', color: '#7E1F2D' },
  { id: 'uni-vert-foret', label: 'Vert forêt grainé', color: '#2C5F45' },
  { id: 'uni-rose', label: 'Rose grainé', color: '#E8A0AC' },
  { id: 'uni-gris-ardoise', label: 'Gris ardoise grainé', color: '#4A5568' },
  // Teintes supplémentaires pour varier les aplats et les fonds.
  { id: 'uni-indigo', label: 'Indigo grainé', color: '#3F51B5' },
  { id: 'uni-violet', label: 'Violet grainé', color: '#6A3FA0' },
  { id: 'uni-magenta', label: 'Magenta grainé', color: '#C2185B' },
  { id: 'uni-corail', label: 'Corail grainé', color: '#F26B5E' },
  { id: 'uni-turquoise', label: 'Turquoise grainée', color: '#19A7A7' },
  { id: 'uni-menthe', label: 'Menthe grainée', color: '#9FD8C0' },
  { id: 'uni-lavande', label: 'Lavande grainée', color: '#B9A7D6' },
  { id: 'uni-ocre', label: 'Ocre grainée', color: '#B8860B' },
  { id: 'uni-brun-terre', label: 'Brun terre grainé', color: '#6B4A2F' },
  { id: 'uni-bleu-petrole', label: 'Bleu pétrole grainé', color: '#1F4E5F' },
  // Teintes franches pour des fonds plus punchy.
  { id: 'uni-jaune-citron', label: 'Jaune citron grainé', color: '#FFE600' },
  { id: 'uni-vert-lime', label: 'Vert lime grainé', color: '#A8E000' },
  { id: 'uni-vert-pomme', label: 'Vert pomme grainé', color: '#5BC236' },
  { id: 'uni-vert-emeraude', label: 'Vert émeraude grainé', color: '#00A878' },
  { id: 'uni-cyan', label: 'Cyan grainé', color: '#00B8F0' },
  { id: 'uni-bleu-electrique', label: 'Bleu électrique grainé', color: '#0057FF' },
  { id: 'uni-outremer', label: 'Outremer grainé', color: '#2536C9' },
  { id: 'uni-violet-vif', label: 'Violet vif grainé', color: '#7B2CBF' },
  { id: 'uni-fuchsia', label: 'Fuchsia grainé', color: '#E6007E' },
  { id: 'uni-rose-vif', label: 'Rose vif grainé', color: '#FF4F9A' },
  { id: 'uni-vermillon', label: 'Vermillon grainé', color: '#FF3B1F' },
  { id: 'uni-mandarine', label: 'Mandarine grainée', color: '#FF7A00' },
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

  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return color

  const lum = luminance(color)
  // Quasi nul sur le noir, proche de 1 sur les fonds clairs.
  const white = Math.max(0, Math.min(1, (lum - 0.04) / 0.7))

  ctx.fillStyle = color
  ctx.fillRect(0, 0, width, height)

  // Taches claires et sombres, comme les fibres d'une feuille de papier.
  // Elles sont dessinées à mi-résolution puis agrandies : ce sont des
  // dégradés doux, le rendu reste identique et le calcul bien plus léger.
  const spotCanvas = document.createElement('canvas')
  const spotWidth = Math.max(1, Math.round(width / 2))
  const spotHeight = Math.max(1, Math.round(height / 2))
  spotCanvas.width = spotWidth
  spotCanvas.height = spotHeight
  const spotCtx = spotCanvas.getContext('2d')
  if (spotCtx) {
    const spots = Math.round((width * height) / 20000)
    for (let i = 0; i < spots; i += 1) {
      const x = Math.random() * spotWidth
      const y = Math.random() * spotHeight
      const radius =
        (0.15 + Math.random() * 0.45) * Math.max(spotWidth, spotHeight)
      const isLight = Math.random() > 0.15
      const gradient = spotCtx.createRadialGradient(x, y, 0, x, y, radius)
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
      spotCtx.fillStyle = gradient
      // Le dégradé est transparent au-delà de son rayon : on limite le
      // remplissage à sa boîte englobante.
      spotCtx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    }
    ctx.drawImage(spotCanvas, 0, 0, width, height)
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
const THUMB_SIZE = { width: 120, height: 150 }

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
    ai: false,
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

function photoBackground(
  source: BackgroundSource,
  ai: boolean,
): BackgroundOption {
  return {
    id: source.id,
    label: source.label,
    plain: false,
    ai,
    src: asset(`backgrounds/${source.file}.jpg`),
    thumb: asset(`backgrounds/thumbs/${source.file}.jpg`),
  }
}

export const BACKGROUNDS: BackgroundOption[] = [
  ...SOURCES.map((source) => photoBackground(source, false)),
  ...PLAIN_SOURCES.map(plainBackground),
  ...AI_SOURCES.map((source) => photoBackground(source, true)),
]

export const DEFAULT_BACKGROUND = 'vivre'

/** Fond associé à la signature « Roussel 2027 ». */
export const ROUSSEL_BACKGROUND = 'roussel-2027'

/** Beige du visuel Roussel 2027, utilisé pour compléter les formats plus hauts. */
export const ROUSSEL_BACKGROUND_FILL = '#E4CEB4'

export function getBackground(id: string) {
  return BACKGROUNDS.find((background) => background.id === id) ?? BACKGROUNDS[0]
}
