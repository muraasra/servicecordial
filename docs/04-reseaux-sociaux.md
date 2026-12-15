# 4. Réseaux sociaux : Facebook et TikTok

## But
Intégrer Facebook **et** TikTok de façon cohérente avec la charte graphique, sans alourdir le site et sans exposer les visiteurs à des traceurs tiers dès leur arrivée.

## Ce qui a été fait

### Bloc « Suivez-nous » (`src/components/SocialHub.jsx`)
- Il remplace l’ancien bloc « Suivez-nous sur Facebook » du pied de page. Il est donc **visible sur toutes les pages** et accessible depuis le menu (« Réseaux » → `#reseaux`).
- Deux **cartes jumelles** au même gabarit : fond `bgCard`, filet doré, icône officielle dans un écrin jaune translucide, description, bouton jaune.
  - L’icône garde la couleur de sa marque : bleu Facebook, et noir ou blanc TikTok selon le thème.
- Les animations d’origine sont conservées : apparition au scroll et **pulsation du bouton « Abonnez-vous »**, appliquée aussi au bouton TikTok en décalé.
- Les liens s’ouvrent dans un nouvel onglet (`rel="noopener noreferrer"`), avec une mention « nouvel onglet » pour les lecteurs d’écran.
- **Si le lien TikTok n’est pas encore renseigné**, la carte reste affichée avec un bouton en pointillés « Bientôt disponible ». La mise en page ne casse jamais.
- Le nom du compte TikTok (`@…`) est extrait automatiquement du lien et affiché sous le titre.
- Le pied de page reprend les deux réseaux en icônes rondes.

### Vidéos TikTok à la une (façade « clic pour charger »)
- Depuis le back-office, on peut coller **jusqu’à 6 liens de vidéos TikTok**. Elles s’affichent sous les cartes, au format vertical 9:16.
- **Rien n’est chargé depuis TikTok** tant que le visiteur ne clique pas sur « lecture ». Un embed TikTok ou Facebook classique télécharge environ 1 à 2 Mo de scripts et dépose des cookies et traceurs dès l’affichage de la page. La façade évite ce poids, le ralentissement et la question du consentement RGPD.
- Au clic, le lecteur officiel (`tiktok.com/embed/v2/<id>`) remplace la façade dans une iframe.

### Pourquoi pas le « Page Plugin » Facebook ?
Le plugin Facebook (fil d’actualité intégré) pèse plus de 1 Mo et dépose des cookies tiers. Il nécessite aussi l’URL publique exacte de la page : le lien actuel est un lien de partage (`/share/…`), que le plugin ne sait pas lire. Une carte avec un appel à l’action clair convertit au moins aussi bien, sans pénalité de performance.

## Paramétrage (back-office → onglet *Réseaux sociaux*)
| Champ | Exemple |
|---|---|
| Lien du profil Facebook | `https://www.facebook.com/share/19tSRm6SgN/` (déjà rempli) |
| Lien du profil TikTok | `https://www.tiktok.com/@moncompte` (**à renseigner**) |
| Description et texte du bouton de chaque réseau | « Abonnez-vous », « Suivez-nous »… |
| Vidéos TikTok à la une | `https://www.tiktok.com/@moncompte/video/7312345678901234567` |

## Fichiers concernés
`src/components/SocialHub.jsx` (nouveau), `src/components/SocialIcons.jsx` (nouveau, logos SVG inline : aucune requête réseau), `src/components/Footer.jsx`, `src/components/Navbar.jsx` (lien « Réseaux »), `src/content/defaultContent.js` (section `social`), `index.html` (`sameAs` du JSON-LD).

## Impacts
- **SEO.** Les liens vers les profils sociaux sont déclarés dans les données structurées (`sameAs`), ce qui aide Google à relier la marque à ses comptes.
- **Performances.** Aucun script tiers au chargement : 0 Ko ajouté.
- **UX.** Les deux réseaux sont présentés de manière égale et accessibles partout. Les vidéos se lisent sans quitter le site.
