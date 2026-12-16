import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import defaultContent from './defaultContent';
import { API } from '../lib/media';

const CACHE_KEY = 'sc-content-v2';
const ContentContext = createContext({ content: defaultContent, setContent: () => {}, preview: null, setPreview: () => {} });

/**
 * Fusion « section par section » : une section enregistrée depuis le back-office
 * remplace ses champs, et tout champ absent retombe sur la valeur par défaut
 * (on peut donc ajouter de nouveaux champs au code sans casser le contenu existant).
 */
export function mergeContent(base, override) {
  if (!override || typeof override !== 'object') return base;
  const out = { ...base };
  for (const key of Object.keys(override)) {
    const b = base[key];
    const o = override[key];
    if (b && o && typeof b === 'object' && typeof o === 'object' && !Array.isArray(b) && !Array.isArray(o)) {
      out[key] = mergeContent(b, o);
    } else if (o !== undefined && o !== null) {
      out[key] = o;
    }
  }
  return out;
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function ContentProvider({ children }) {
  // 1. Affichage immédiat : contenu par défaut + dernière version connue (cache local)
  const [remote, setRemote] = useState(readCache);

  // 2. Rafraîchissement silencieux depuis l'API (réponse servie par le CDN Netlify)
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(API.content, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || typeof data !== 'object') return;
        setRemote(data);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(data));
        } catch {
          /* quota plein : on ignore */
        }
      })
      .catch(() => {
        /* hors-ligne ou dev local sans fonctions : on garde le contenu par défaut */
      });
    return () => ctrl.abort();
  }, []);

  // Aperçu non publié depuis le back-office (n'est visible que dans l'onglet de l'administrateur)
  const [preview, setPreview] = useState(null);

  const value = useMemo(
    () => ({
      content: mergeContent(defaultContent, preview || remote),
      published: mergeContent(defaultContent, remote),
      setContent: setRemote,
      preview,
      setPreview,
    }),
    [remote, preview]
  );
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export const useContent = () => useContext(ContentContext).content;
export const useContentControls = () => useContext(ContentContext);
