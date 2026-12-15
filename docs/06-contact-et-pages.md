# 6. Page Contact et nouvelles pages

## 6.1 Page Contact (refonte)

### But
Que les demandes arrivent réellement, et réduire les frictions pour convertir une visite en demande de devis.

### Problème corrigé : formulaire Netlify
Netlify détecte les formulaires **en lisant le HTML statique au moment du déploiement**. Or le formulaire était rendu par React, côté navigateur : il n’existait pas dans le HTML. Les envois risquaient d’aboutir à une page 404 et de ne jamais apparaître dans *Netlify → Forms*. À vérifier dans le tableau de bord : si aucune soumission n’a jamais été reçue, c’est la cause.

**Correctif :**
- Un formulaire « fantôme » caché, déclarant tous les champs, est placé dans `index.html`. Netlify le détecte au déploiement.
- Le formulaire React envoie les données en arrière-plan (`fetch`, encodage `application/x-www-form-urlencoded`), avec le champ `form-name=contact`.
- Le piège anti-robots (`bot-field`) est conservé.

### Améliorations
- Nouveaux champs : **téléphone / WhatsApp**, **prestation souhaitée** et **date de l’événement**. Ces trois champs sont facultatifs.
- **Présélection automatique.** Les boutons « Commander — Pack X » (offres) et « Réserver cette prestation » (mission) ouvrent le formulaire avec le bon choix déjà sélectionné (`/contact?pack=…`).
- **États clairs.** « Envoi en cours… », un écran de confirmation « Merci, c’est bien reçu ! », et un message d’erreur avec l’e-mail de secours en cas d’échec.
- **Coordonnées cliquables.** `mailto:`, `tel:` et boutons **WhatsApp** (`wa.me`) pour chaque numéro.
- **Accessibilité.** Libellés reliés aux champs, autocomplétion (`name`, `email`, `tel`) et clavier numérique sur mobile pour le téléphone.

### Fichiers
`src/pages/Contact.jsx`, `index.html` (formulaire statique), `src/lib/motion.js` (helpers `tel:` et WhatsApp).

### Impacts
- **SEO.** Titre de page dédié (« Contact — Service Cordial »).
- **Performances.** La page est chargée à la demande, soit 2,9 Ko compressés.
- **UX.** Les demandes sont fiabilisées, la saisie est plus rapide et le contact WhatsApp se fait en un clic, ce qui est essentiel pour une clientèle au Canada et au Cameroun.

## 6.2 Page 404 (nouvelle)

### But
Ne plus afficher une page vide quand une adresse est erronée.

### Mise en œuvre
Une route `*` affiche `src/pages/NotFound.jsx` : message à la charte (« Cette surprise reste introuvable ») et bouton de retour à l’accueil. La règle de réécriture SPA de `netlify.toml` renvoie toutes les adresses vers l’application, qui affiche alors cette page.

### Impacts
- **SEO.** Aucun impact négatif : la page est légère et oriente vers l’accueil.
- **UX.** Le visiteur n’est plus jamais bloqué.

## 6.3 Route dérobée `/coulisses-sc`
Voir la [fiche 5](05-back-office.md).
