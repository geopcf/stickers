# Pancarte — PCF Brie-Sénart

Générateur de stickers / pancartes pour la section PCF de Brie-Sénart.

- Titre et sous-titre en Impact (fallback Anton), et note optionnelle en plus
  petit sous le sous-titre (Inter). Chaque texte peut être agrandi via son
  curseur de taille.
- Majuscules activables texte par texte (titre et sous-titre cochés par défaut).
- Alignement gauche / centre / droite réglable pour chaque texte.
- Trois formats : carré 1:1 (1080 × 1080), post 4:5 (1080 × 1350) et story 9:16 (1080 × 1920).
- Export PNG direct depuis le navigateur.
- Textes déplaçables à la souris/au doigt et redimensionnables. Un bouton
  « Centrer horizontalement » annule les décalages horizontaux et remet
  l'alignement au centre, sans changer la position verticale ni les tailles.
- Surlignage optionnel du titre, du sous-titre et de la note, sous forme
  d'aplats sans encadré. Désactivé, le texte s'affiche sans rectangle arrondi.
- Aplats noirs par défaut, avec choix de couleur indépendant pour le titre,
  le sous-titre et la note : noir, crème, sable, bleu nuit, rouge, orange ou
  bleu-vert.
- Titre découpé en lignes, chacune sur son propre aplat chevauchant le
  précédent. Seule la ligne du haut est inclinée, avec un angle réglable dans
  « Position & taille » ; les textes restent toujours dessinés au-dessus des
  aplats. Le sous-titre possède aussi son propre angle.
- Email de la section intégré en pied de pancarte :
  `section.briesenart@seineetmarne.pcf.fr`.
- Charte graphique : rouge `#E30613`, crème `#F4F1EA`, sable `#E7D3BC`,
  bleu nuit `#1F2E50`, orange `#F4971C`, bleu-vert `#138277` et noir profond.
  Le fond est choisi parmi les visuels de `images/background` (servis depuis
  `public/backgrounds`, dans une grille défilante ; « Vivre » est sélectionné
  par défaut). Les visuels générés par IA, rangés dans `images/background/IA`,
  sont masqués par défaut et affichés via la case « Inclure les images
  générées par IA ». S'y ajoutent sept aplats unis texturés (texture papier
  générée dans le navigateur) ou une image importée via la tuile « + » (gardée
  en mémoire pour la session), avec un voile sombre pour la lisibilité.
- Filtres graphiques appliqués au visuel de fond uniquement (texte, aplats et
  signature intacts), avec une intensité réglable et des pastilles d'aperçu
  réel du fond courant. Colorimétrie : sépia, noir & blanc, contraste, délavé,
  bichromie rouge, bichromie nuit, négatif, solarisation. Impression : sérigraphie
  (posterisation en aplats), pochoir, riso (décalage des canaux), trame,
  hachures, grain papier. Effets : vignette, mosaïque, kaléidoscope, ondulation.
- Bas de pancarte : logo blanc de la section Brie-Sénart et adresse email,
  posés directement sur le visuel, sans bandeau. En signature « Cartographe
  encarté », l'emblème blanc remplace le logo, sans filets.

## Développement

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Déploiement

Le workflow GitHub Actions (`.github/workflows/deploy.yml`) construit et publie
le site sur GitHub Pages à chaque push sur `main`. Il faut activer
**Settings → Pages → Source : GitHub Actions** dans le dépôt.

Le `base` de Vite est relatif (`./`), donc le build fonctionne aussi bien à la
racine que sous `/stickers/`.

## Assets

- `images/avatar.jpg` : référence graphique du fond (rayons crème/rouge,
  médaillon noir, grain d'impression).
- `public/favicon.svg` : icône du site, dans la même palette.
- `images/logo.svg`, `public/brie-senart-logo*.png` et `public/pcf-logo.png` :
  anciens fichiers conservés dans le dépôt, mais plus utilisés par
  l'application.
