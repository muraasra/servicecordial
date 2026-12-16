# 1. Refonte visuelle, ergonomie et UI/UX

## But
Moderniser le site, améliorer la lisibilité, l’expérience mobile et l’accessibilité, sans changer son identité. La palette, les polices, les dégradés, les deux thèmes et l’esprit « premium & chaleureux » restent identiques.

## Modifications majeures par rapport à la version actuelle

| Zone | Avant | Après |
|---|---|---|
| **Navigation** | 3 liens. « Acceuil » mal orthographié. La police Playfair ne s’appliquait pas (`font-[Playfair Display]` est une classe invalide). Le soulignement au survol n’avait pas de couleur, donc il restait invisible | 5 liens : Accueil, Nos offres, Notre art, Réseaux, Contact. Playfair est bien appliquée. Soulignement jaune animé. Bouton « Réserver » sur grand écran. Le lien de la page active est souligné |
| **Menu mobile** | Le voile sombre ne couvrait que la barre. Pas de touche Échap. Pas d’attributs ARIA | Voile plein écran légèrement flouté. Ouverture animée. Échap ferme le menu et rend le focus au bouton. Défilement de fond bloqué. CTA « Préparer une surprise » ajouté |
| **Accueil (hero)** | Un seul bouton. Texte gris à 60 % d’opacité, peu lisible | Deuxième bouton « Découvrir nos offres ». Sous-titre en couleur secondaire, plus lisible. Titre ajusté sur mobile. Bouton lecture/pause sur la vidéo (exigence WCAG 2.2.2) |
| **Mission** | Les visuels prévus pour chaque prestation n’étaient jamais affichés, et `img1.png` / `img2.png` n’existaient pas | La carte active montre la photo, ou la vidéo, de la prestation, avec un fondu enchaîné. Les cartes sont des boutons accessibles au clavier. Le bouton « Réserver » présélectionne la prestation dans le formulaire |
| **Offres** | Changement de diapositive toutes les 10 s, même pendant la lecture. Rien au clavier ni au toucher | Pause au survol, au focus et quand l’onglet est masqué. Flèches ← → du clavier. Glissement au doigt sur mobile. Indicateur de position. Onglets soulignés en jaune. « Commander — Pack X » présélectionne le pack |
| **Notre Art** | Galerie statique. Le bouton « Voir toute la galerie » menait au formulaire de contact | **Nouvelle visionneuse plein écran** : clic, flèches, Échap, glissement. Légende au survol. Le bouton devient « Commander une création » |
| **Réseaux sociaux** | Bloc Facebook seul | Bloc « Suivez-nous » avec **Facebook et TikTok** traités à l’identique. Vidéos TikTok à la une en option ([fiche 4](04-reseaux-sociaux.md)) |
| **Pied de page** | Titre « Notre Art » à la place de la marque. Coordonnées non cliquables | Logo et nom « Service Cordial ». E-mail, téléphones et WhatsApp cliquables. Icônes des réseaux. Année du copyright automatique |
| **Contact** | Formulaire probablement jamais reçu par Netlify ([fiche 6](06-contact-et-pages.md)) | Formulaire corrigé, envoi sans rechargement, message de confirmation. Champs téléphone, prestation et date ajoutés. Boutons WhatsApp |
| **Retour en haut** | Bouton simple | Anneau de progression de lecture autour du bouton |
| **Erreur 404** | Page blanche | Page 404 à la charte ([fiche 6](06-contact-et-pages.md)) |

## Accessibilité (WCAG)
- **Contraste.** Le texte blanc sur le jaune, sur le bouton Facebook et le badge « Nouveau » en thème clair, était illisible (ratio 1,6:1). Le texte posé sur l’accent est désormais toujours bleu nuit `#0F172A` (ratio 11:1).
- **Navigation au clavier.** Lien d’évitement « Aller au contenu ». Contour de focus jaune cohérent sur tout le site. Le menu, le carrousel, la galerie et la visionneuse sont utilisables au clavier.
- **Lecteurs d’écran.** Étiquettes ARIA sur tous les boutons-icônes. `aria-expanded` et `aria-pressed`. Rôles `tablist`/`tab` pour les packs. `aria-live` pour les contenus qui changent.
- **Préférence « réduire les animations ».** Elle est désormais respectée : les animations décoratives sont neutralisées et la vidéo ne démarre pas seule. Détails dans la [fiche 2](02-animations.md).
- **Langue et formulaires.** La page est déclarée en français (`lang="fr"`). Les champs du formulaire sont reliés à leurs libellés (`htmlFor`), avec l’autocomplétion appropriée.
- **Thème.** Le thème est appliqué avant l’affichage, ce qui supprime le flash blanc au chargement en mode sombre. La barre du navigateur mobile prend la couleur du thème.

## Mise en œuvre technique
- **Contenu éditable.** Le contenu est extrait des composants vers `src/content/defaultContent.js`, ce qui le rend modifiable depuis le back-office.
- **Polices.** Les polices sont auto-hébergées avec `@fontsource`, dans les graisses réellement utilisées. Avant, seule Playfair 700 était chargée : le titre en 400 était donc une graisse simulée par le navigateur.
- **Tailwind v4.** Les tokens `font-display` et `font-sans` sont dans `@theme`. Le soulignement des liens et les champs sont définis en CSS.
- **Bugs corrigés.**
  - L’identifiant `nos-offres` était présent deux fois, si bien que les liens « Nos offres » pouvaient viser la mauvaise section.
  - L’écouteur de scroll de la barre de navigation était réinstallé à chaque pixel défilé.
  - Les images `/img1.png` et `/img2.png` étaient introuvables.
  - `opacity: 30` dans la timeline du hero n’avait aucun effet visible.
- **Ancien lien.** L’identifiant `#acceuil` est conservé, pour que les anciens liens partagés continuent de fonctionner.

## Fichiers concernés
`index.html`, `src/index.css`, `src/main.jsx`, `src/App.jsx`, `src/components/Navbar.jsx`, `Heros.jsx`, `Nosoffres.jsx`, `Notrearts.jsx`, `Footer.jsx`, `SocialHub.jsx`, `SocialIcons.jsx`, `ScrollToTop.jsx`, `ThemeContext.jsx`, `Picture.jsx`, `Seo.jsx`, `src/pages/*`, `src/content/*`, `src/lib/*`.

## Impacts
- **SEO**
  - `<title>` et meta description explicites, modifiables depuis le back-office.
  - Balises Open Graph et Twitter Card avec une image de partage 1200×630.
  - Données structurées `LocalBusiness` (JSON-LD), `robots.txt` et manifeste web.
  - Textes alternatifs sur toutes les images.
  - Hiérarchie de titres corrigée : un seul `h1` par page, puis des `h2` par section.
- **Performances.** Voir la [fiche 3](03-performances-et-couts.md).
- **UX.** Navigation plus complète, parcours de commande plus court (pack présélectionné) et interface plus lisible sur mobile.
