# 5. Back-office léger (route dérobée)

## But
Permettre de modifier les textes, les images, les sections et les liens des réseaux sociaux **sans toucher au code et sans redéployer le site**.

## Mode d’emploi

### 1. Configuration initiale (une seule fois, dans Netlify)
1. *Site configuration → Environment variables → Add a variable*.
2. Créer **`ADMIN_PASSWORD`** avec un mot de passe long, par exemple 4 ou 5 mots séparés par des tirets.
3. Recommandé : créer **`ADMIN_SECRET`**, une longue chaîne aléatoire. Elle sert à signer les sessions. Si elle est absente, une clé est dérivée du mot de passe.
4. Redéployer une fois : *Deploys → Trigger deploy*.

> Changer `ADMIN_PASSWORD` ou `ADMIN_SECRET`, puis redéployer, déconnecte immédiatement toutes les sessions ouvertes.

### 2. Accès
- Adresse : **`https://<votre-site>/coulisses-sc`**.
- Cette route n’apparaît nulle part sur le site. Elle est exclue de l’indexation (`noindex` en meta et en en-tête HTTP) et n’est pas listée dans `robots.txt`, pour ne pas la révéler.
- Pour changer l’adresse : définir la variable `VITE_ADMIN_PATH` (par exemple `/mon-atelier`) dans Netlify, puis redéployer. Penser à adapter le bloc `[[headers]]` correspondant dans `netlify.toml`.

### 3. Utilisation
| Onglet | Ce qu’on peut modifier |
|---|---|
| **Accueil** | Titre, sous-titre, texte du bouton |
| **Mission** | Sur-titre, titre, introduction, badge, bouton. **Prestations** : ajouter, supprimer, réordonner ; emoji, titre, description, photo ou vidéo. **Chiffres clés** |
| **Offres** | Titre, texte du bouton, durée du défilement automatique. **Packs** : ajouter, supprimer, réordonner ; nom, accroche, description, photo |
| **Galerie** | Titre, description, bouton. **Images** : ajouter, supprimer, réordonner ; texte alternatif, taille (petite, moyenne, grande), badge, cadrage |
| **Réseaux sociaux** | Liens, descriptions et boutons Facebook et TikTok. Jusqu’à 6 vidéos TikTok à la une |
| **Contact & pied de page** | Titre, introduction, disponibilités, e-mail. Téléphones : libellé et option WhatsApp. Présentation et copyright du pied de page |
| **Référencement** | Titre et description Google, avec un compteur de caractères |

**Images.** Le bouton « Choisir / envoyer » ouvre la **médiathèque**, qui regroupe :
- les images envoyées ;
- les vidéos du site ;
- les images d’origine.

Une nouvelle image est **redimensionnée et convertie en WebP directement dans le navigateur** (800 et 1600 px, environ 100 à 300 Ko) avant l’envoi. Une photo de téléphone de 10 Mo n’alourdit donc jamais le site.

**Boutons d’action :**
- **Aperçu** : affiche le site avec les modifications **non publiées**, visibles uniquement dans votre navigateur. Un bandeau « Revenir à l’édition » permet de retourner à l’éditeur, où le brouillon est conservé.
- **Publier** : met en ligne pour tous les visiteurs, en quelques secondes et sans redéploiement.
- **Historique des versions** : les 15 dernières versions publiées sont archivées. « Charger » une version la place dans l’éditeur ; il suffit ensuite de publier.
- **Exporter / Importer une sauvegarde** : fichier JSON de tout le contenu.
- **Réinitialiser la section** : revient au contenu d’origine de la section affichée.
- Un indicateur « Modifications non publiées » s’affiche, et le navigateur prévient avant de quitter la page avec des changements non publiés.

## Sécurité
- **Mot de passe.** Il n’est jamais stocké dans le code. Il est comparé côté serveur, en temps constant (`timingSafeEqual`).
- **Jeton de session.** Il est signé **HMAC-SHA256**, valable **8 heures**, et conservé dans `sessionStorage` : il disparaît à la fermeture de l’onglet. Toute modification du jeton est détectée.
- **Anti force brute.** 5 essais par adresse IP toutes les 15 minutes, avec un délai de 600 ms par échec. Les compteurs sont stockés dans Netlify Blobs.
- **Contrôles côté serveur.**
  - Toutes les écritures (contenu, images, suppression) exigent le jeton.
  - La taille est limitée : 256 Ko pour le contenu, 3 Mo par image.
  - Les types d’image sont vérifiés : WebP, JPEG, PNG ou AVIF.
  - Les clés de fichiers sont validées par expression régulière, ce qui empêche toute traversée de chemin.
- **Affichage sans risque.** Le contenu est rendu par React, donc échappé : aucune injection HTML possible depuis le back-office.
- **En-têtes HTTP.** `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` et `X-Frame-Options`, plus `X-Robots-Tag: noindex` et `no-store` sur la route d’administration.
- **Limite.** Il s’agit d’un accès unique partagé (un seul mot de passe), adapté à un site vitrine géré par une ou deux personnes. Pour des comptes nominatifs, il faudrait passer à Netlify Identity ou à un fournisseur OAuth.

## Fonctionnement technique
```
Visiteur ──GET──▶ /.netlify/functions/content ──▶ CDN Netlify (cache durable)
                                                    └─(si purgé)─▶ fonction ─▶ Netlify Blobs « sc-content »
Admin ──POST mot de passe──▶ admin-login ──▶ jeton HMAC
Admin ──PUT + jeton──▶ content ──▶ archive l’ancienne version ─▶ écrit ─▶ purge le cache CDN
Admin ──POST image + jeton──▶ media ──▶ Netlify Blobs « sc-media » ──▶ servie avec cache immuable 1 an
```
- **Affichage côté site** (`src/content/ContentContext.jsx`) :
  - le site s’affiche **immédiatement** avec le contenu par défaut, ou la dernière version gardée en cache dans le navigateur ;
  - il se met ensuite à jour silencieusement avec le contenu publié ;
  - si l’API est indisponible, le site continue de fonctionner avec le contenu par défaut.
- **Fusion du contenu.** Elle se fait section par section : un nouveau champ ajouté plus tard dans le code s’affiche même si le contenu publié est plus ancien.
- **Références d’images.** Identifiant du manifeste (`pack-amour`), image envoyée (`upload:<id>|<ratio>`) ou URL absolue.

## Fichiers concernés
| Fichier | Rôle |
|---|---|
| `netlify/lib/auth.mjs` | Mot de passe, jeton HMAC, helpers |
| `netlify/functions/admin-login.mjs` | Connexion et limitation des essais |
| `netlify/functions/content.mjs` | Lecture publique (cache CDN) et publication |
| `netlify/functions/content-history.mjs` | Liste et lecture des versions archivées |
| `netlify/functions/media.mjs` | Envoi, liste, suppression et service des images |
| `src/admin/Admin.jsx` | Interface : connexion, éditeur, aperçu, historique |
| `src/admin/fields.jsx` | Champs, listes éditables, médiathèque |
| `src/admin/api.js` | Client de l’API et optimisation des images dans le navigateur |
| `src/content/ContentContext.jsx`, `defaultContent.js` | Contenu par défaut, fusion, aperçu |
| `src/lib/config.js` | Chemin de la route dérobée |

## Développement local
- `npm run dev` : le site fonctionne avec le contenu par défaut. L’éditeur s’affiche, mais la connexion indique que l’API est introuvable.
- `npx netlify dev` : environnement complet, avec les fonctions et les Blobs locaux. Il faut définir `ADMIN_PASSWORD` dans un fichier `.env`, qui est ignoré par Git.

## Tests réalisés
- **Fonctions, testées contre un serveur Blobs local : 20 vérifications.** Contenu vide, en-tête de cache, refus sans jeton, mauvais et bon mot de passe, publication, historique et restauration, jeton altéré, taille maximale, envoi, lecture, liste et suppression d’image, clé malveillante, blocage au 6e essai, absence de configuration.
- **Parcours de bout en bout dans un navigateur.** Connexion, modification, envoi d’image, aperçu non publié, retour au brouillon, publication. Un nouveau visiteur voit ensuite les modifications : titre, compte TikTok, image envoyée.

## Impacts
- **SEO.** Titre et description Google modifiables. Textes alternatifs des images gérés depuis l’interface. La route d’administration n’est jamais indexée.
- **Performances.** L’éditeur est chargé à la demande, donc absent du site public. Le contenu est servi par le CDN. Les images envoyées sont automatiquement optimisées.
- **UX.** Le client gagne en autonomie : les mises à jour prennent quelques secondes, sans développeur ni redéploiement, avec un aperçu avant publication et un retour arrière possible.
