/**
 * Contenu par défaut du site.
 *
 * C'est la « source de vérité » embarquée dans le code : elle s'affiche
 * toujours, même si le back-office n'a jamais été utilisé ou si l'API est
 * indisponible. Le back-office (route dérobée) enregistre une version
 * modifiée de cet objet, qui vient la remplacer section par section.
 *
 * Références d'images acceptées partout où il y a un champ `image` :
 *   - un identifiant du manifeste média (ex. "pack-amour") → AVIF/WebP + srcset
 *   - "upload:<clé>" → image envoyée depuis le back-office
 *   - une URL absolue (https://…)
 */
const defaultContent = {
  version: 2,

  seo: {
    title: 'Service Cordial — Surprises, packs cadeaux & décoration d’événements',
    description:
      'Service Cordial met en scène vos émotions : surprises personnalisées, packs amour, anniversaire, baptême et compositions sur mesure. Réponse sous 24h, 7j/7.',
  },

  hero: {
    title: 'Service Cordial',
    subtitle:
      'Offrez plus qu’un cadeau, offrez une surprise. Mariages, anniversaires… nous mettons en scène vos émotions avec élégance.',
    ctaLabel: 'Préparer une surprise',
  },

  mission: {
    eyebrow: 'Notre mission',
    title: 'Transformez chaque instant en souvenir',
    intro: 'Nous créons des moments mémorables grâce à des surprises personnalisées et pensées avec cœur.',
    badge: 'Service Premium',
    ctaLabel: 'Réserver cette prestation',
    items: [
      { id: 'anniv', emoji: '🎉', title: 'Anniversaires', desc: 'Des surprises personnalisées, élégantes et pleines d’émotion.', media: 'image', image: 'mission-anniversaire' },
      { id: 'romantique', emoji: '💖', title: 'Moments romantiques', desc: 'Une mise en scène délicate, pensée avec cœur, pour marquer les esprits.', media: 'image', image: 'mission-romantique' },
      { id: 'domicile', emoji: '🎁', title: 'Surprises à domicile', desc: 'Décor, musique, timing… tout est orchestré pour un effet WAOUH.', media: 'video', image: 'hero-video' },
      { id: 'remerciements', emoji: '🙌', title: 'Remerciements & reconnaissance', desc: 'Offrir du plaisir en cadeau, avec discrétion et professionnalisme.', media: 'image', image: 'mission-remerciements' },
      { id: 'special', emoji: '✨', title: 'Événements spéciaux', desc: 'Une expérience unique, authentique, élégante et mémorable.', media: 'image', image: 'galerie-4' },
    ],
    stats: [
      { value: '100%', label: 'Personnalisé' },
      { value: '24/7', label: 'À l’écoute' },
    ],
  },

  offers: {
    title: 'Nos Offres',
    ctaLabel: 'Commander',
    autoplaySeconds: 10,
    packs: [
      { id: 'amour', name: 'Pack amour', title: 'Exprimez vos sentiments avec élégance', description: 'Un pack pensé pour surprendre, émouvoir et créer des moments romantiques inoubliables.', image: 'pack-amour' },
      { id: 'anniversaire', name: 'Pack anniversaire', title: 'Célébrez chaque année avec style', description: 'Tout le nécessaire pour organiser un anniversaire mémorable sans stress ni improvisation.', image: 'pack-anniversaire' },
      { id: 'bapteme', name: 'Pack baptême', title: 'Un moment sacré, parfaitement organisé', description: 'Une solution complète pour célébrer le baptême dans la sérénité et l’élégance.', image: 'pack-bapteme' },
      { id: 'compose', name: 'Pack composé', title: 'Créez un événement à votre image', description: 'Composez librement votre pack selon vos besoins et le style de votre événement : bouquet d’argent, bouquet de fleurs…', image: 'pack-compose' },
    ],
  },

  gallery: {
    title: 'Notre Art',
    description:
      'Découvrez notre savoir-faire à travers une sélection de nos créations les plus emblématiques. Chaque composition raconte une histoire unique, mêlant élégance, créativité et attention aux détails.',
    ctaLabel: 'Commander une création',
    images: [
      { image: 'galerie-1', alt: 'Création florale Service Cordial', size: 'small', badge: 'Nouveau' },
      { image: 'galerie-2', alt: 'Mise en scène d’une surprise', size: 'medium' },
      { image: 'galerie-3', alt: 'Composition florale', size: 'large', pos: '70% 35%' },
      { image: 'galerie-4', alt: 'Décoration de table', size: 'small' },
      { image: 'galerie-5', alt: 'Arrangement créatif', size: 'medium' },
      { image: 'galerie-6', alt: 'Détails raffinés', size: 'small' },
    ],
  },

  social: {
    title: 'Suivez-nous',
    subtitle: 'Restez connecté avec nous et découvrez nos dernières œuvres, coulisses et projets !',
    facebook: {
      url: 'https://www.facebook.com/share/19tSRm6SgN/?mibextid=wwXIfr',
      label: 'Facebook',
      description: 'Nos réalisations, les avis de nos clients et nos actualités.',
      cta: 'Abonnez-vous',
    },
    tiktok: {
      // À renseigner depuis le back-office (ex. https://www.tiktok.com/@moncompte)
      url: '',
      label: 'TikTok',
      description: 'Les coulisses de nos surprises en vidéo, du montage à la révélation.',
      cta: 'Suivez-nous',
    },
    // Liens de vidéos TikTok à mettre en avant (chargées seulement au clic).
    tiktokVideos: [],
  },

  contact: {
    title: 'Parlons de votre prochaine surprise',
    intro: 'Décrivez-nous l’émotion que vous souhaitez créer. Nous vous répondrons rapidement avec une proposition personnalisée.',
    availability: '7j/7 – Réponses sous 24h',
    email: 'servicecordiale@gmail.com',
    phones: [
      { label: 'Canada', number: '+1 514 574 3785', whatsapp: true },
      { label: 'Cameroun', number: '+237 686 35 35 24', whatsapp: true },
    ],
  },

  footer: {
    tagline: 'Service Cordial vous offre une galerie unique et des services créatifs pour sublimer vos projets et événements.',
    copyright: 'SERVICE CORDIAL — Notre Art, notre service créatif.',
  },
};

export default defaultContent;
