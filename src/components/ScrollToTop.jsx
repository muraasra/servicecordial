import React, { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';
import { useThemeColors } from './ThemeContext';
import { prefersReducedMotion } from '../lib/motion';

/** Bouton « retour en haut » + anneau de progression de lecture (nouveau). */
const ScrollToTop = () => {
  const [progress, setProgress] = useState(0);
  const colors = useThemeColors();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const visible = progress > 0 && window.scrollY > 300;
  const C = 2 * Math.PI * 22;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })}
      className={`fixed bottom-6 right-6 md:bottom-8 md:right-8 z-40 grid place-items-center w-12 h-12 rounded-full shadow-lg transition-all duration-300 hover:scale-110 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
      style={{ backgroundColor: colors.accent, color: colors.accentInk }}
      aria-label="Retour en haut"
      tabIndex={visible ? 0 : -1}
    >
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48" aria-hidden>
        <circle cx="24" cy="24" r="22" fill="none" stroke="rgba(15,23,42,0.18)" strokeWidth="2.5" />
        <circle cx="24" cy="24" r="22" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
      </svg>
      <ChevronUp size={22} aria-hidden />
    </button>
  );
};

export default ScrollToTop;
