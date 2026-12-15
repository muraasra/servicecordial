# 2. Inventaire des animations conservées et améliorées

## Principe
Aucune animation d’origine n’a été supprimée. Elles ont toutes été conservées, avec la même librairie (GSAP + ScrollTrigger), les mêmes durées, les mêmes courbes et les mêmes déclencheurs. Les améliorations portent sur trois points :

1. **Accessibilité.** Toutes les animations décoratives sont déclarées dans `gsap.matchMedia()` sous la condition `(prefers-reduced-motion: no-preference)`. Un visiteur qui a demandé à son système de réduire les animations, par exemple à cause d’un vestibulaire sensible, voit le contenu directement à sa place finale. Pour tous les autres visiteurs, le rendu est inchangé.
2. **Performance.**
   - Seul le plugin `ScrollTrigger` est importé. Avant, `gsap/all` importait aussi `SplitText`, qui n’était pas utilisé.
   - Les animations sont proprement nettoyées (`mm.revert()`, `revertOnUpdate`) quand le contenu change.
   - La vidéo est mise en pause hors de l’écran.
   - L’écouteur de scroll de la barre de navigation n’est plus réinstallé à chaque pixel défilé.
3. **Robustesse.** Les animations restent fonctionnelles même quand le nombre d’éléments change depuis le back-office : ajout d’un pack, d’une image, etc.

Dans le code, chaque animation d’origine est repérée par un commentaire `ANIMATION D’ORIGINE n°X`, et chaque ajout par `NOUVEAU`.

## Animations d’origine

| n° | Animation | Fichier | Statut |
|---|---|---|---|
| 1 | Entrée de la barre de navigation depuis le haut (`y: -100 → 0`, 1 s, `power3.out`) | `Navbar.jsx` | ✅ Conservée. Ne se « bat » plus avec l’animation n°3 au premier affichage |
| 2 | Fond de la barre qui se floute et se colore au scroll (`scrub`) | `Navbar.jsx` | ✅ Conservée à l’identique |
| 3 | Barre masquée au scroll vers le bas, réaffichée au scroll vers le haut, puis masquée automatiquement après 5 s | `Navbar.jsx` | ✅ Conservée. **Améliorée** : la barre reste visible si le menu est ouvert ou si la navigation se fait au clavier |
| 4 | **Effet « Freepik » du hero** (desktop) : section épinglée, texte qui s’efface vers le haut, vidéo qui s’agrandit jusqu’au plein écran, trois images flottantes qui s’envolent en tournant | `Heros.jsx` | ✅ Conservée à l’identique : mêmes trajectoires, rotations, `scrub: 1`, `end: +=150%`. Les images flottantes sont maintenant au format AVIF/WebP |
| 5 | Léger zoom de la vidéo au scroll (mobile et tablette) | `Heros.jsx` | ✅ Conservée |
| 6 | Mission active qui suit le scroll et le survol | `Heros.jsx` | ✅ Conservée. **Étendue** au focus clavier et au clic |
| 7 | Entrée de la section Offres : titre, barre jaune, **faisceau lumineux**, onglets en cascade | `Nosoffres.jsx` | ✅ Conservée |
| 8 | Transition des diapositives : zoom-fondu de l’image centrale, fondu des images latérales, montée des textes | `Nosoffres.jsx` | ✅ Conservée. **Plus fluide** : une seule timeline `fromTo` remplace l’enchaînement « disparaît puis réapparaît », ce qui supprime le saut visible |
| 9 | Défilement automatique des packs (10 s) | `Nosoffres.jsx` | ✅ Conservée. **Améliorée** : pause au survol, au focus et quand l’onglet est masqué. Durée réglable dans le back-office (0 = désactivé) |
| 10 | Entrée de « Notre Art » : titre, barre, description | `Notrearts.jsx` | ✅ Conservée |
| 11 | Apparition des images de la galerie en cascade (montée, zoom, rotation -5°) | `Notrearts.jsx` | ✅ Conservée |
| 12 | Parallaxe alterné des images de la galerie (desktop) | `Notrearts.jsx` | ✅ Conservée |
| 13 | Zoom et rotation au survol des images, voile doré et halo intérieur | `Notrearts.jsx` | ✅ Conservée. **Étendue** au focus clavier |
| 14 | Remplissage jaune du bouton de la galerie au survol | `Notrearts.jsx` | ✅ Conservée |
| 15 | Apparition du bloc réseaux sociaux au scroll | `SocialHub.jsx` (anciennement `Footer.jsx`) | ✅ Conservée |
| 16 | **Pulsation douce** du bouton « Abonnez-vous » (`scale 1.03`, 1,8 s, infinie) | `SocialHub.jsx` | ✅ Conservée. **Étendue** au bouton TikTok, avec un décalage d’une demi-période |
| 17 | Apparition des colonnes du pied de page en cascade | `Footer.jsx` | ✅ Conservée |

Les micro-interactions CSS d’origine sont aussi conservées : bouton thème (agrandissement et rotation de 12°), flèche du CTA qui glisse, agrandissement des boutons au survol, cartes mission.

## Nouvelles animations (dans le même esprit)

| Animation | Fichier |
|---|---|
| Apparition en cascade du titre, du sous-titre et des boutons du hero au chargement | `Heros.jsx` |
| Fondu enchaîné du visuel de la carte mission active | `Heros.jsx` |
| « Respiration » lente du faisceau lumineux des offres, comme un projecteur | `Nosoffres.jsx` |
| Soulignement jaune glissant de l’onglet du pack actif, et indicateur de position | `Nosoffres.jsx` |
| Ouverture animée du menu mobile (panneau, puis liens en cascade) | `Navbar.jsx` |
| Soulignement jaune des liens de navigation (prévu dans l’original mais invisible) | `index.css` |
| Fondu d’ouverture de la visionneuse de la galerie | `Notrearts.jsx` |
| Apparition des cartes Facebook et TikTok en cascade, icône qui pivote au survol | `SocialHub.jsx` |
| Anneau de progression de lecture autour du bouton « retour en haut » | `ScrollToTop.jsx` |
| Placeholder flou : chaque image apparaît en fondu sur un aperçu flou d’environ 300 octets | `Picture.jsx` |
| Page contact : apparition des blocs en cascade | `Contact.jsx` |
