import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { Link } from 'react-router-dom';
import { useThemeColors } from './ThemeContext';
import { useContent } from '../content/ContentContext';
import Picture from './Picture';
import { MOTION_OK, prefersReducedMotion } from '../lib/motion';

const Nosoffres = () => {
    const colors = useThemeColors();
    const { offers } = useContent();
    const packs = offers.packs;
    const total = packs.length;

    const [rawIndex, setCurrentIndex] = useState(0);
    const currentIndex = total ? rawIndex % total : 0;
    const [paused, setPaused] = useState(false);
    const sectionRef = useRef(null);
    const carouselRef = useRef(null);
    const touchX = useRef(null);
    const firstSlide = useRef(true);

    // ANIMATION D'ORIGINE n°7 — entrée de section : titre, barre, faisceau lumineux, onglets
    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, () => {
            gsap.timeline({
                defaults: { ease: "power2.out", duration: 0.8 },
                scrollTrigger: { trigger: sectionRef.current, start: "top 80%", once: true },
            })
                .from('.offers-title', { y: 40, opacity: 0 })
                .from('.offers-bar', { scaleX: 0, transformOrigin: "center" }, "-=0.4")
                .from('.light-beam', { opacity: 0, scale: 0.5 }, "-=0.2")
                .from('.offers-nav button', { y: 20, opacity: 0, stagger: 0.1 }, "-=0.3");

            // NOUVEAU — le faisceau « respire » très légèrement, comme un projecteur
            gsap.to('.light-beam svg', { opacity: 0.8, duration: 2.6, ease: 'sine.inOut', repeat: -1, yoyo: true });
        });
        return () => mm.revert();
    }, { scope: sectionRef });

    // ANIMATION D'ORIGINE n°8 — transition des diapositives (image centrale, images latérales, textes).
    // Le faisceau lumineux n'est pas touché, comme dans la version d'origine.
    useGSAP(() => {
        if (firstSlide.current) {
            firstSlide.current = false;
            return;
        }
        if (prefersReducedMotion()) return;
        const tl = gsap.timeline({ defaults: { duration: 0.7, ease: "power2.out" } });

        tl.fromTo('.main-image-gsap', { scale: 1.1, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5 })
            .fromTo(['.side-image-prev', '.side-image-next'], { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.1)
            .fromTo('.title-gsap', { y: 20, opacity: 0 }, { y: 0, opacity: 1 }, 0.05)
            .fromTo('.details-title-gsap', { y: 20, opacity: 0 }, { y: 0, opacity: 1 }, 0.12)
            .fromTo('.details-description-gsap', { y: 20, opacity: 0 }, { y: 0, opacity: 1 }, 0.19);

        return () => tl.kill();
    }, { scope: sectionRef, dependencies: [currentIndex] });

    const goToSlide = useCallback((index) => setCurrentIndex(((index % total) + total) % total), [total]);

    // ANIMATION D'ORIGINE n°9 — défilement automatique (10 s par défaut, réglable dans le back-office).
    // Amélioré : pause au survol / focus / onglet masqué, et désactivé si « réduire les animations ».
    useEffect(() => {
        const seconds = Number(offers.autoplaySeconds) || 0;
        if (paused || !seconds || total < 2 || prefersReducedMotion()) return;
        const id = setInterval(() => {
            if (!document.hidden) setCurrentIndex((prev) => (prev + 1) % total);
        }, seconds * 1000);
        return () => clearInterval(id);
    }, [paused, total, offers.autoplaySeconds]);

    if (!total) return null;
    const at = (o) => packs[(currentIndex + o + total) % total];
    const current = at(0);
    const prev = at(-1);
    const next = at(1);

    const onKeyDown = (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); goToSlide(currentIndex - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); goToSlide(currentIndex + 1); }
    };

    return (
        <section ref={sectionRef} id="nos-offres" aria-labelledby="offres-titre" className="relative py-20 px-6 overflow-hidden" style={{ background: colors.bgPrimary }}>
            {/* Titre + faisceau lumineux (création originale conservée) */}
            <div className="text-center mb-8 relative">
                <h2 id="offres-titre" className="offers-title font-display text-4xl md:text-5xl font-bold mb-4" style={{ color: colors.textPrimary }}>
                    {offers.title}
                </h2>
                <div className="offers-bar w-24 h-1 mx-auto relative" style={{ backgroundColor: colors.accent, boxShadow: `0 0 20px ${colors.accent}` }}>
                    <div
                        className="absolute left-1/2 top-0 -translate-x-1/2 w-3 h-2 rounded-full pointer-events-none"
                        style={{ backgroundColor: colors.accent, boxShadow: `0 0 30px 8px ${colors.accent}`, zIndex: 10 }}
                    />
                </div>

                <div
                    className="light-beam absolute left-1/2 -translate-x-1/2 pointer-events-none"
                    aria-hidden
                    style={{ top: '100%', marginTop: '-4px', zIndex: 3, height: '170px', overflow: 'hidden' }}
                >
                    <svg width="400" height="280" viewBox="0 0 400 280" preserveAspectRatio="xMidYMin meet" className="max-w-[90vw]">
                        <defs>
                            <linearGradient id="lightGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" style={{ stopColor: colors.accent, stopOpacity: 0.4 }} />
                                <stop offset="70%" style={{ stopColor: colors.accent, stopOpacity: 0.5 }} />
                                <stop offset="100%" style={{ stopColor: colors.accent, stopOpacity: 0.6 }} />
                            </linearGradient>
                            <filter id="lightBlur">
                                <feGaussianBlur in="SourceGraphic" stdDeviation="20" />
                            </filter>
                        </defs>
                        <path d="M 200 0 L 80 280 L 320 280 Z" fill="url(#lightGradient)" filter="url(#lightBlur)" />
                        <path d="M 200 0 L 140 280 L 260 280 Z" fill="url(#lightGradient)" filter="url(#lightBlur)" opacity="0.7" />
                        <line x1="300" y1="0" x2="200" y2="280" stroke={colors.accent} strokeWidth="2" opacity="0.5" filter="url(#lightBlur)" />
                    </svg>
                </div>
            </div>

            {/* Onglets des packs */}
            <div className="offers-nav flex flex-wrap justify-center gap-x-6 gap-y-2 mb-16 relative z-10" role="tablist" aria-label="Choisir un pack">
                {packs.map((pack, index) => {
                    const active = index === currentIndex;
                    return (
                        <button
                            key={pack.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            aria-controls="offre-active"
                            className={`relative pb-2 px-1 text-sm md:text-base transition-all duration-500 ${active ? 'font-bold opacity-100 scale-110' : 'opacity-60 hover:opacity-90'}`}
                            style={{ color: colors.textPrimary }}
                            onClick={() => goToSlide(index)}
                        >
                            {pack.name}
                            <span
                                aria-hidden
                                className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full transition-transform duration-500 origin-center"
                                style={{ backgroundColor: colors.accent, transform: `scaleX(${active ? 1 : 0})` }}
                            />
                        </button>
                    );
                })}
            </div>

            {/* Carrousel */}
            <div
                ref={carouselRef}
                id="offre-active"
                role="tabpanel"
                aria-roledescription="carrousel"
                aria-label={`${current.name} — ${currentIndex + 1} sur ${total}`}
                tabIndex={0}
                onKeyDown={onKeyDown}
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
                onTouchStart={(e) => { touchX.current = e.touches[0].clientX; setPaused(true); }}
                onTouchEnd={(e) => {
                    const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
                    if (Math.abs(dx) > 50) goToSlide(currentIndex + (dx < 0 ? 1 : -1));
                    touchX.current = null;
                }}
                className="max-w-7xl mx-auto relative rounded-3xl"
                style={{ minHeight: '500px' }}
            >
                <div className="relative h-72 sm:h-96 flex items-center justify-center mb-12 md:mb-16">
                    <div className="side-image-prev absolute left-0 md:left-12 z-0 -rotate-6 hidden sm:block" aria-hidden>
                        <Picture
                            image={prev.image}
                            sizes="256px"
                            imgClassName="w-44 h-32 md:w-64 md:h-52 object-cover rounded-lg shadow-xl"
                            imgStyle={{ opacity: 0.4, filter: 'brightness(0.7)' }}
                            placeholder={false}
                        />
                    </div>

                    <div className="main-image-container relative z-20 flex justify-center items-center">
                        <div className="absolute inset-0 rounded-2xl"
                            style={{ background: `radial-gradient(circle, ${colors.accent}15 0%, transparent 80%)`, filter: 'blur(40px)', transform: 'scale(1.5)' }}
                        />
                        <Picture
                            key={current.id}
                            image={current.image}
                            alt={`${current.name} — ${current.title}`}
                            sizes="(min-width: 768px) 384px, 288px"
                            className="main-image-gsap relative block"
                            imgClassName="w-72 h-56 md:w-96 md:h-80 object-cover rounded-2xl shadow-2xl"
                            imgStyle={{ boxShadow: `0 20px 60px -15px ${colors.accent}60, 0 0 40px -10px ${colors.accent}40` }}
                        />
                    </div>

                    <div className="side-image-next absolute right-0 md:right-12 z-0 rotate-6 hidden sm:block" aria-hidden>
                        <Picture
                            image={next.image}
                            sizes="256px"
                            imgClassName="w-44 h-32 md:w-64 md:h-52 object-cover rounded-lg shadow-xl"
                            imgStyle={{ opacity: 0.4, filter: 'brightness(0.7)' }}
                            placeholder={false}
                        />
                    </div>
                </div>

                {/* Flèches */}
                {['prev', 'next'].map((dir) => (
                    <button
                        key={dir}
                        type="button"
                        className={`absolute ${dir === 'prev' ? 'left-0' : 'right-0'} top-36 sm:top-48 -translate-y-1/2 z-30 p-3 rounded-full backdrop-blur-sm transition-all hover:scale-110`}
                        style={{ backgroundColor: `${colors.accent}20`, color: colors.accent }}
                        onClick={() => goToSlide(currentIndex + (dir === 'prev' ? -1 : 1))}
                        aria-label={dir === 'prev' ? `Pack précédent : ${prev.name}` : `Pack suivant : ${next.name}`}
                    >
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
                            {dir === 'prev'
                                ? <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" />
                                : <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" />}
                        </svg>
                    </button>
                ))}

                {/* Détails + Commander */}
                <div className="flex flex-col-reverse md:flex-row items-center md:items-start justify-between gap-8 mt-8">
                    <div className="text-center md:text-left">
                        <Link
                            to={`/contact?pack=${encodeURIComponent(current.name)}`}
                            className="inline-flex items-center justify-center rounded-full font-display font-bold transition-all px-8 py-4 hover:scale-105"
                            style={{ backgroundColor: colors.accent, color: colors.accentInk, boxShadow: `0 4px 20px ${colors.accent}40` }}
                        >
                            {offers.ctaLabel} — {current.name}
                        </Link>
                        {/* Indicateur de position */}
                        <div className="flex justify-center md:justify-start gap-2 mt-5" aria-hidden>
                            {packs.map((p, i) => (
                                <span key={p.id} className="h-1.5 rounded-full transition-all duration-500"
                                    style={{ width: i === currentIndex ? 28 : 8, backgroundColor: i === currentIndex ? colors.accent : colors.line }} />
                            ))}
                        </div>
                    </div>

                    <div className="details max-w-md text-center md:text-left" aria-live="polite">
                        <p className="title-gsap text-2xl md:text-3xl font-bold mb-3" style={{ color: colors.accent }}>
                            {current.name}
                        </p>
                        <h3 className="details-title-gsap text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>
                            {current.title}
                        </h3>
                        <p className="details-description-gsap text-sm md:text-base leading-relaxed" style={{ color: colors.textSecondary }}>
                            {current.description}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Nosoffres;
