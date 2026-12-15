import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { ADMIN_PATH } from '../lib/config';

const PAGE_TITLES = { '/contact': 'Contact' };

/** Met à jour <title>, la meta description et le « noindex » de la route d'administration. */
export default function Seo() {
  const { pathname } = useLocation();
  const { seo } = useContent();

  useEffect(() => {
    const isAdmin = pathname.startsWith(ADMIN_PATH);
    const page = PAGE_TITLES[pathname];
    document.title = page ? `${page} — Service Cordial` : seo.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', seo.description);

    let robots = document.querySelector('meta[name="robots"]');
    if (isAdmin) {
      if (!robots) {
        robots = document.createElement('meta');
        robots.name = 'robots';
        document.head.appendChild(robots);
      }
      robots.content = 'noindex, nofollow';
    } else robots?.remove();
  });

  return null;
}
