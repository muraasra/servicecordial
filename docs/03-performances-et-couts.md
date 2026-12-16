# 3. Optimisation des performances et des coûts

## But
Diviser le poids des pages pour accélérer le site, surtout sur mobile et en 3G/4G (une partie de la clientèle consulte depuis le Cameroun), et réduire la bande passante facturée par Netlify.

## Constat de départ
- **21 Mo de vidéo** chargés automatiquement par chaque visiteur dès l’accueil (`video.mp4`, débit de 10,5 Mbit/s).
- **Photos d’appareil photo brutes** servies telles quelles : `img1.jpg` faisait 17 Mo en 5326×7990 px, `img_art.jpg` 3,2 Mo, `img3_hero.jpg` 1,6 Mo… alors qu’elles s’affichent sur moins de 600 px de large.
- Lazy loading présent seulement dans la galerie. Aucun format moderne. Aucun `srcset`.
- Le dossier `dist/` (76,5 Mo) était versionné dans Git, avec une vidéo de 20 Mo qui n’était utilisée nulle part (`IMG_0360.mp4`).
- Les polices étaient chargées depuis Google Fonts, avec une graisse manquante.

## Mise en œuvre technique

### 1. Pipeline média : `scripts/optimize-media.mjs` (commande `npm run media`)
- Les originaux sont déplacés dans `media-src/`. Ce dossier n’est jamais déployé et reste la source de vérité.
- **Images.** Chaque image est déclinée en **AVIF** (qualité 50) et **WebP** (qualité 74) à 2 ou 3 largeurs adaptées à son usage (400 → 1600 px), plus un JPEG de repli. Le traitement utilise `sharp`.
- **Placeholder flou (LQIP).** Un aperçu de 24 px, d’environ 300 octets, est inscrit dans `src/content/media-manifest.json`. L’image définitive apparaît en fondu par-dessus.
- **Vidéo.** H.264, sans piste audio (la vidéo est muette), avec `faststart` pour que la lecture démarre avant la fin du téléchargement. Deux versions sont produites : **720 px de large pour ordinateur (2,9 Mo)** et **480 px pour mobile (1,2 Mo)**. Un poster JPEG de 94 Ko est affiché instantanément.
- **Logo et icônes.** Logo en 96 et 192 px (WebP et PNG), favicons, icône 512 px, image de partage 1200×630.

### 2. Composant `<Picture>` (`src/components/Picture.jsx`)
```html
<picture>
  <source type="image/avif" srcset="…-400.avif 400w, …-800.avif 800w, …-1200.avif 1200w" sizes="…">
  <source type="image/webp" srcset="…">
  <img src="…-800.jpg" loading="lazy" decoding="async">
</picture>
```
- Le navigateur télécharge **le seul format et la seule taille** adaptés à l’écran : une image de 400 px sur mobile, de 1200 px sur un écran Retina.
- `loading="lazy"` est le comportement **par défaut, sur toutes les images**. Une image n’est chargée qu’à l’approche de la zone visible.

### 3. Vidéo du hero
- Une source `media` différente sur mobile et sur ordinateur.
- Lecture automatique seulement si le visiteur accepte les animations et n’a pas activé l’économiseur de données (`Save-Data` / 2G). Sinon, seul le poster est chargé, avec `preload="none"`.
- Pause automatique quand la vidéo sort de l’écran, ce qui économise batterie et CPU.

### 4. Code et polices
- **Découpage du code.** La page Contact, la page 404 et **tout le back-office** sont chargés à la demande. Un visiteur de l’accueil ne télécharge pas les 30 Ko de l’éditeur.
- **GSAP.** Seul `ScrollTrigger` est importé.
- **Polices auto-hébergées** (`@fontsource`, subset latin, woff2). Elles sont servies depuis le même domaine : aucune connexion vers Google, ce qui est aussi plus simple côté RGPD.

### 5. Cache (`netlify.toml`)
- `/assets/*` et `/media/*` sont servis avec `Cache-Control: public, max-age=31536000, immutable`. Un visiteur qui revient ne retélécharge **rien**.
- L’API de contenu du back-office est mise en cache sur le **CDN Netlify**, avec `Netlify-CDN-Cache-Control: durable` et une étiquette de cache. La fonction ne s’exécute donc presque jamais pour les visiteurs. Le cache est purgé automatiquement à chaque publication.

## Résultats mesurés
Mesures prises dans Chromium avec l’instrumentation réseau (octets réellement transférés), ancienne et nouvelle version servies localement :

| Mesure | Avant | Après | Gain |
|---|---|---|---|
| Accueil, arrivée (ordinateur) | 30,1 Mo | 3,2 Mo | **−89 %** |
| Page entière défilée (ordinateur) | 39,5 Mo | 3,3 Mo | **−92 %** |
| Page entière défilée (mobile) | 39,5 Mo | 2,2 Mo | **−94 %** |
| Toutes les images du site (originaux → toutes déclinaisons) | 59 Mo | 5,6 Mo de fichiers, dont **un seul format et une seule taille téléchargés par image** | ≈ −95 % par image affichée |
| Vidéo d’accueil | 21 Mo | 2,9 Mo / 1,2 Mo | −86 % / −94 % |
| Taille du déploiement | 76,5 Mo | 11 Mo | −86 % |

Le JavaScript passe de 126 à 134 Ko compressés. Cette hausse de 8 Ko correspond à la visionneuse, au bloc réseaux sociaux, à la gestion du contenu et à l’accessibilité ; elle est négligeable face aux 36 Mo économisés.

## Le coût Netlify (environ 20 £ par mois) : analyse et recommandations

> ⚠️ Les grilles tarifaires Netlify évoluent. Les chiffres ci-dessous sont à **vérifier dans *Team settings → Billing*** avant toute décision.

**1. D’où viennent probablement les 20 £ ?** Ce montant correspond au prix de l’abonnement **Pro** de Netlify : environ 19 à 20 $ par membre et par mois, hors taxes. Il s’agit donc d’un **forfait fixe**, pas d’une facture liée à la consommation. Un site vitrine de cette taille n’a pas besoin de ce plan.

**2. Pourquoi le site pouvait « justifier » un plan payant.** À environ 30 à 40 Mo par visite, quelques milliers de visites par mois consomment des dizaines, voire des centaines de Go. Cela dépasse les quotas gratuits.
- **Ancienne tarification** : 100 Go par mois inclus dans l’offre gratuite.
- **Tarification à crédits**, pour les comptes créés depuis fin 2025 : la bande passante est facturée en crédits par Go, et chaque déploiement en production coûte aussi des crédits.

**3. Après optimisation**, un ordre de grandeur pour 1 000 visites :

| | Avant | Après |
|---|---|---|
| Bande passante pour 1 000 visites (accueil sur ordinateur, cas défavorable) | ≈ 30 Go | ≈ 3 Go |
| Visites couvertes par 100 Go | ≈ 3 300 | ≈ 30 000 (plus encore avec le cache navigateur sur les visites suivantes) |

**4. Le back-office évite des déploiements.** Une modification de texte, d’image ou de lien ne déclenche **aucun build** : le contenu est stocké dans Netlify Blobs. Sur la tarification à crédits, où chaque déploiement en production est facturé, c’est une économie directe. Les fonctions coûtent très peu : le contenu public est servi depuis le cache CDN, et elles ne s’exécutent qu’à la publication ou lors de l’édition.

**Recommandation.** Avec un poids divisé par 10 à 15, **l’offre gratuite (ou l’offre « Personal » à environ 9 $, sur la tarification à crédits) devrait suffire** pour le trafic d’un site vitrine. Il faudrait alors repasser l’équipe Netlify sur ce plan. Pour décider, surveiller pendant un mois l’onglet *Usage* : bande passante, crédits consommés et nombre de déploiements. Si l’équipe compte plusieurs membres sur le plan Pro, retirer les membres inutiles réduit aussi la facture.

Cette refonte justifie donc de **réduire** le coût d’hébergement, plutôt que de le conserver. À défaut, si le plan Pro reste nécessaire pour d’autres raisons (plusieurs sites, collaborateurs), elle garantit une très large marge de trafic avant tout dépassement.

## Fichiers concernés
`scripts/optimize-media.mjs`, `media-src/*`, `public/media/*`, `src/content/media-manifest.json`, `src/lib/media.js`, `src/components/Picture.jsx`, `src/components/Heros.jsx` (vidéo), `src/main.jsx` (polices), `src/App.jsx` (chargement à la demande), `netlify.toml`, `.gitignore`.

## Ajouter ou remplacer une image d’origine
1. Déposer l’original dans `media-src/`.
2. Le déclarer dans l’objet `IMAGES` de `scripts/optimize-media.mjs` (identifiant, fichier, largeurs).
3. Lancer `npm run media`, puis utiliser l’identifiant dans le contenu.
4. Pour les images courantes, le plus simple reste le **back-office**. Il optimise automatiquement les images envoyées : redimensionnement en 800 et 1600 px, conversion en WebP.

## Impacts
- **SEO.** Les Core Web Vitals sont meilleurs : LCP plus rapide grâce au poster préchargé et aux images légères, et CLS réduit grâce aux dimensions et ratios connus. Google en tient compte dans le classement mobile.
- **Performances.** Chargement quasi instantané en 4G. Le site devient utilisable en 3G.
- **UX.** Les images ne « sautent » plus à l’écran : elles apparaissent en fondu sur un aperçu flou. La batterie est préservée grâce à la pause de la vidéo hors écran.
