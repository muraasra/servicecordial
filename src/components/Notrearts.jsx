import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useThemeColors } from './ThemeContext';
import { useContent } from '../content/ContentContext';
import Picture from './Picture';
import { MOTION_OK, REDUCED } from '../lib/motion';

const SIZE_CLASSES = {
  small: 'row-span-1',
  medium: 'row-span-2 md:col-span-1',
  large: 'row-span-2 md:row-span-3 md:col-span-2',
};
const MIN_HEIGHT = { small: 200, medium: 300, large: 400 };

/** NOUVEAU — visionneuse plein écran (clavier, swipe, focus piégé) */
function Lightbox({ images, index, onClose, onNavigate }) {
  const ref = useRef(null);
  const closeRef = useRef(null);
  const touchX = useRef(null);
  const img = images[index];

  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNavigate(-1);
      if (e.key === 'ArrowRight') onNavigate(1);
      if (e.key === 'Tab') {
        const f = ref.current.querySelectorAll('button');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    if (!window.matchMedia(REDUCED).matches) gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previous?.focus?.();
    };
  }, [onClose, onNavigate]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`Galerie — ${img.alt || 'création'} (${index + 1}/${images.length})`}
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 md:p-10"
      style={{ backgroundColor: 'rgba(5,10,20,0.92)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
        if (Math.abs(dx) > 50) onNavigate(dx < 0 ? 1 : -1);
      }}
    >
      <Picture
        key={img.image}
        image={img.image}
        alt={img.alt}
        sizes="90vw"
        className="block max-w-full max-h-full"
        imgClassName="max-w-[92vw] max-h-[82vh] w-auto h-auto object-contain rounded-xl shadow-2xl"
      />
      <p className="absolute bottom-5 left-0 right-0 text-center text-sm text-white/80 px-6">
        {img.alt} <span className="text-[#FFC107]">· {index + 1}/{images.length}</span>
      </p>
      <button ref={closeRef} type="button" onClick={onClose} aria-label="Fermer la galerie"
        className="absolute top-4 right-4 grid place-items-center w-12 h-12 rounded-full bg-white/10 text-white hover:bg-[#FFC107] hover:text-[#0F172A] transition-colors">
        <X aria-hidden />
      </button>
      <button type="button" onClick={() => onNavigate(-1)} aria-label="Image précédente"
        className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 grid place-items-center w-12 h-12 rounded-full bg-white/10 text-white hover:bg-[#FFC107] hover:text-[#0F172A] transition-colors">
        <ChevronLeft aria-hidden />
      </button>
      <button type="button" onClick={() => onNavigate(1)} aria-label="Image suivante"
        className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 grid place-items-center w-12 h-12 rounded-full bg-white/10 text-white hover:bg-[#FFC107] hover:text-[#0F172A] transition-colors">
        <ChevronRight aria-hidden />
      </button>
    </div>
  );
}

export default function NotreArt() {
  const colors = useThemeColors();
  const { gallery } = useContent();
  const images = gallery.images;
  const galleryRef = useRef(null);
  const sectionRef = useRef(null);
  const [open, setOpen] = useState(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    const items = gsap.utils.toArray('.gallery-item', galleryRef.current);

    mm.add(MOTION_OK, () => {
      // ANIMATION D'ORIGINE n°10 — titre, barre et description
      gsap.timeline({ scrollTrigger: { trigger: sectionRef.current, start: "top 80%", once: true } })
        .from('.art-title', { y: 50, opacity: 0, duration: 0.8, ease: "power3.out" })
        .from('.art-bar', { scaleX: 0, transformOrigin: "center", duration: 0.6, ease: "power2.out" }, "-=0.4")
        .from('.art-description', { y: 30, opacity: 0, duration: 0.7, ease: "power2.out" }, "-=0.3");

      // ANIMATION D'ORIGINE n°11 — apparition des images en cascade (stagger)
      gsap.from(items, {
        opacity: 0, y: 60, scale: 0.85, rotation: -5, duration: 1.2, ease: "power3.out",
        stagger: { amount: 0.8, from: "start", ease: "power1.inOut" },
        scrollTrigger: { trigger: galleryRef.current, start: "top 75%", once: true },
      });
    });

    // ANIMATION D'ORIGINE n°12 — parallaxe alterné (desktop)
    mm.add(`(min-width: 768px) and ${MOTION_OK}`, () => {
      items.forEach((item, index) => {
        gsap.to(item, {
          y: index % 2 === 0 ? 30 : -30,
          ease: "none",
          scrollTrigger: { trigger: item, start: "top bottom", end: "bottom top", scrub: 1.5 },
        });
      });
    });

    return () => mm.revert();
  }, { scope: sectionRef, dependencies: [images.length], revertOnUpdate: true });

  const close = useCallback(() => setOpen(null), []);
  const navigate = useCallback((d) => setOpen((i) => (i + d + images.length) % images.length), [images.length]);

  return (
    <section ref={sectionRef} id="notre-art" aria-labelledby="art-titre" className="py-20 px-6 overflow-hidden" style={{ background: colors.bgPrimary }}>
      <div className="max-w-7xl mx-auto">
        <h2 id="art-titre" className="art-title font-display text-4xl md:text-5xl font-bold text-center mb-4" style={{ color: colors.textPrimary }}>
          {gallery.title}
        </h2>
        <div className="art-bar w-24 h-1 mx-auto mb-8" style={{ backgroundColor: colors.accent }}></div>

        <p className="art-description text-sm md:text-base text-center max-w-3xl mx-auto mb-16 leading-relaxed" style={{ color: colors.textSecondary }}>
          {gallery.description}
        </p>

        {/* Galerie masonry */}
        <ul
          ref={galleryRef}
          className="grid gap-4 md:gap-6 max-w-6xl mx-auto"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gridAutoFlow: 'dense' }}
        >
          {images.map((img, idx) => (
            <li
              key={`${img.image}-${idx}`}
              className={`gallery-item group relative rounded-xl overflow-hidden shadow-lg ${SIZE_CLASSES[img.size] || SIZE_CLASSES.small}`}
              style={{ background: colors.isDark ? '#1E293B' : '#F1F5F9', minHeight: `${MIN_HEIGHT[img.size] || 200}px` }}
            >
              <button type="button" onClick={() => setOpen(idx)} className="absolute inset-0 w-full h-full cursor-zoom-in"
                aria-label={`Agrandir : ${img.alt || `création ${idx + 1}`}`}>
                {/* ANIMATION D'ORIGINE n°13 — zoom + rotation au survol, voile et halo lumineux */}
                <Picture
                  image={img.image}
                  alt={img.alt || ''}
                  sizes={img.size === 'large' ? '(min-width: 768px) 66vw, 100vw' : '(min-width: 768px) 33vw, 100vw'}
                  className="block w-full h-full"
                  imgClassName="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 group-hover:rotate-2 group-focus-visible:scale-110"
                  imgStyle={{ objectPosition: img.pos || '50% 50%' }}
                />
                <span aria-hidden className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `linear-gradient(135deg, ${colors.accent}20 0%, transparent 60%)` }} />
                <span aria-hidden className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ boxShadow: `inset 0 0 40px ${colors.accent}40` }} />
                {img.alt && (
                  <span className="absolute left-3 bottom-3 right-3 text-left text-sm font-medium text-white opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 drop-shadow">
                    {img.alt}
                  </span>
                )}
              </button>

              {img.badge && (
                <span className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm pointer-events-none"
                  style={{ backgroundColor: `${colors.accent}E6`, color: colors.accentInk }}>
                  {img.badge}
                </span>
              )}
            </li>
          ))}
        </ul>

        <div className="text-center mt-16">
          {/* ANIMATION D'ORIGINE n°14 — remplissage jaune du bouton au survol */}
          <Link
            to="/contact"
            className="group relative inline-flex items-center justify-center px-8 py-4 rounded-full font-display font-bold text-lg overflow-hidden transition-all duration-300 hover:scale-105"
            style={{ backgroundColor: 'transparent', border: `2px solid ${colors.accent}`, color: colors.accent }}
          >
            <span className="relative z-10 transition-colors duration-300 group-hover:text-slate-900">
              {gallery.ctaLabel}
            </span>
            <span aria-hidden className="absolute inset-0 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" style={{ backgroundColor: colors.accent }} />
          </Link>
        </div>
      </div>

      {open !== null && images[open] && <Lightbox images={images} index={open} onClose={close} onNavigate={navigate} />}
    </section>
  );
}
