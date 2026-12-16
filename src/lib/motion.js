/** Préférences d'animation de l'utilisateur. */
export const REDUCED = '(prefers-reduced-motion: reduce)';
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(REDUCED).matches;

/** Économiseur de données activé (Chrome Android, Edge…) ou connexion 2G. */
export const saveData = () => {
  const c = typeof navigator !== 'undefined' ? navigator.connection : undefined;
  return Boolean(c && (c.saveData || /2g/.test(c.effectiveType || '')));
};

export const telHref = (n) => `tel:${n.replace(/[^\d+]/g, '')}`;
export const whatsappHref = (n) => `https://wa.me/${n.replace(/\D/g, '')}`;
