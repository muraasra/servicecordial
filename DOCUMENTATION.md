# Service Cordial — Documentation de la refonte

Ce document est le point d’entrée de la refonte. Chaque évolution majeure a sa fiche détaillée dans [`docs/`](docs/). Chaque fiche présente le but, la mise en œuvre technique, les fichiers concernés et l’impact sur le SEO, les performances et l’UX.

| # | Fiche | Contenu |
|---|-------|---------|
| 1 | [Refonte visuelle & UI/UX](docs/01-refonte-ui-ux.md) | Hiérarchie, mobile, navigation, accessibilité, micro-interactions. Liste des modifications majeures par rapport à l’ancienne version |
| 2 | [Inventaire des animations](docs/02-animations.md) | Les 17 animations d’origine, toutes conservées, et les améliorations apportées |
| 3 | [Performances & coûts d’hébergement](docs/03-performances-et-couts.md) | Images AVIF/WebP, `srcset`, lazy loading, vidéo, gains mesurés, analyse du coût Netlify |
| 4 | [Réseaux sociaux : Facebook & TikTok](docs/04-reseaux-sociaux.md) | Bloc « Suivez-nous », façades vidéo TikTok sans traceurs |
| 5 | [Back-office léger (route dérobée)](docs/05-back-office.md) | Mode d’emploi, sécurité, fonctionnement technique |
| 6 | [Page Contact & nouvelles pages](docs/06-contact-et-pages.md) | Correction du formulaire Netlify, page 404 |

---

## Récapitulatif express

### Ce qui ne change pas
- **La charte graphique.** Palette identique : jaune `#FFC107`, bleu nuit `#0F172A` / `#0B1220`, dégradés radiaux, et les mêmes polices (*Playfair Display* et *Poppins*). Les thèmes clair et sombre sont conservés.
- **Les sections et les textes.** Accueil, mission, offres, « Notre Art », Facebook, pied de page et page contact sont tous repris.
- **Les animations originales.** Toutes les animations sont conservées, voir l’[inventaire](docs/02-animations.md).

### Gains mesurés
Mesures prises dans le même navigateur, en local, avant et après la refonte :

| Mesure | Avant | Après | Gain |
|---|---|---|---|
| Poids transféré à l’arrivée sur l’accueil (ordinateur) | **30,1 Mo** | **3,2 Mo** | **−89 %** |
| Poids transféré pour la page entière (ordinateur) | **39,5 Mo** | **3,3 Mo** | **−92 %** |
| Poids transféré pour la page entière (mobile) | **39,5 Mo** | **2,2 Mo** | **−94 %** |
| Vidéo d’accueil | 21,0 Mo | 2,9 Mo (ordinateur) / 1,2 Mo (mobile) | −86 à −94 % |
| Taille du site déployé (`dist/`) | 76,5 Mo | 11 Mo | −86 % |

Les mesures détaillées et l’analyse du coût sont dans [docs/03](docs/03-performances-et-couts.md).

### Points d’action pour la mise en ligne
1. **Netlify, variables d’environnement.** Dans *Site configuration → Environment variables*, créer `ADMIN_PASSWORD`, un mot de passe long. `ADMIN_SECRET` (une longue chaîne aléatoire) est conseillé mais facultatif.
2. **TikTok.** Renseigner l’adresse du compte depuis le back-office (onglet *Réseaux sociaux*). Tant qu’elle est vide, la carte TikTok affiche « Bientôt disponible ».
3. **Build.** Le fichier `netlify.toml` fixe maintenant la commande (`npm run build`) et le dossier publié (`dist`). Le dossier `dist/` n’est plus versionné dans Git.
4. **Formulaire de contact.** Après le premier déploiement, vérifier que le formulaire « contact » apparaît dans *Netlify → Forms*. Voir [docs/06](docs/06-contact-et-pages.md).
5. **Domaine.** Une fois le nom de domaine définitif connu, passer `og:image` en URL absolue dans `index.html`, puis ajouter un `sitemap.xml`.

### Arborescence
```
media-src/                 originaux haute définition (jamais déployés)
scripts/optimize-media.mjs pipeline images/vidéo → public/media + manifeste
public/media/              déclinaisons AVIF / WebP / JPEG / MP4 optimisées
src/
  content/defaultContent.js   contenu par défaut (éditable via le back-office)
  content/ContentContext.jsx  chargement + fusion du contenu publié
  content/media-manifest.json généré : tailles, ratios, placeholders flous
  components/                 sections du site (Navbar, Heros, Nosoffres, …)
  components/Picture.jsx      image responsive (AVIF/WebP + srcset + lazy)
  components/SocialHub.jsx    bloc Facebook + TikTok
  pages/                      Home, Contact, NotFound
  admin/                      back-office (chargé uniquement sur la route dérobée)
netlify/functions/         API du back-office (contenu, médias, connexion, historique)
netlify/lib/auth.mjs       authentification (jeton HMAC)
netlify.toml               build, en-têtes de cache et de sécurité
```

### Commandes
```bash
npm install          # dépendances
npm run dev          # développement (le site fonctionne, l’API du back-office non)
npx netlify dev      # développement complet, avec les fonctions et le back-office
npm run media        # régénérer les images et la vidéo optimisées après ajout dans media-src/
npm run build        # build de production
npm run lint
```
